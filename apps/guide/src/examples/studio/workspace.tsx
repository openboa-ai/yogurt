import "./studio.css";
import * as Y from "@openboa/yogurt";
import { useEffect, useRef, useState } from "react";
import {
  type AgentRecord,
  type BriefDecision,
  type ReviewState,
  recordDecision,
  studioAgents,
  studioFiles,
  type View,
  workspaceViews,
} from "./fixtures";
import { briefActivity, buildFleetRuns } from "./fleet-overview";
import { useSchedule } from "./schedule";
import { StudioSearch } from "./studio-search";
import type { SavedReleaseDraft } from "./work";
import { WorkspaceModals } from "./workspace-modals";
import { renderStudioPanel, type StudioPanelContext } from "./workspace-panels";

const primaryWorkspaceIds: readonly View[] = [
  "overview",
  "tasks",
  "workflows",
  "schedule",
  "library",
  "usage",
];

const systemViewIds: readonly View[] = ["customers", "extensions", "providers", "settings", "help"];

function StudioTitle({
  view,
  activeAgent,
  state,
  pageKey,
}: {
  view: View;
  activeAgent: AgentRecord | undefined;
  state: Y.GazeState;
  pageKey: string;
}) {
  return (
    <Y.Heading level={2} variant="card" className="studio-view-title">
      {activeAgent && (
        <Y.AgentAvatar
          agent={activeAgent.art}
          color={activeAgent.color}
          size={28}
          state={state}
          label=""
        />
      )}
      <Y.CausalShutter triggerKey={pageKey}>
        {activeAgent ? (
          <span className="studio-agent-name">{activeAgent.name}</span>
        ) : (
          workspaceViews.find((item) => item.id === view)?.label
        )}
      </Y.CausalShutter>
    </Y.Heading>
  );
}

const startView: { view: View; selected: string } = { view: "overview", selected: "kai" };

export function StudioWorkspace({ appearance }: { appearance: "light" | "dark" }) {
  const [sessionId, setSessionId] = useState(0);
  return (
    <StudioWorkspaceSession
      key={sessionId}
      appearance={appearance}
      initialNotice={sessionId > 0 ? "Sample restarted." : ""}
      onRestartSample={() => {
        setSessionId((n) => n + 1);
      }}
    />
  );
}

function useRestartFocus(hasNotice: boolean, target: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (hasNotice) target.current?.focus({ preventScroll: true });
  }, [hasNotice, target]);
}

function StudioWorkspaceSession({
  appearance,
  initialNotice,
  onRestartSample,
}: {
  appearance: "light" | "dark";
  initialNotice: string;
  onRestartSample: () => void;
}) {
  const [trail, setTrail] = useState<{ views: (typeof startView)[]; index: number }>({
    views: [startView],
    index: 0,
  });
  const [visited, setVisited] = useState<ReadonlySet<View>>(() => new Set(["overview"]));
  const { view, selected } = trail.views[trail.index] ?? startView;
  const mountedViews = visited.has(view) ? visited : new Set([...visited, view]);
  const [items, setItems] = useState(studioAgents);
  const main = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<BriefDecision[]>([]);
  const gateState = decisions[0]?.state ?? "pending";
  const [releaseDraft, setReleaseDraft] = useState<string>();
  const [savedReleaseNotes, setSavedReleaseNotes] = useState<SavedReleaseDraft>();
  const [displayName, setDisplayName] = useState("Mina Park");
  const [review, setReview] = useState<ReviewState>("running");
  const [fleetOpen, setFleetOpen] = useState(false);
  const [files, setFiles] = useState(studioFiles);
  const schedule = useSchedule();
  const [fileTarget, setFileTarget] = useState<{ id: string }>();
  const [search, setSearch] = useState(false);
  const [scheme, setScheme] = useState<"light" | "dark">();
  const [server, setServer] = useState("Sourdough Studio");
  const [workspaces, setWorkspaces] = useState(["Sourdough Studio", "Local workspace"]);
  const [manage, setManage] = useState(false);
  const [notice, setNotice] = useState(initialNotice);
  const [restart, setRestart] = useState(false);
  const [remove, setRemove] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  useRestartFocus(Boolean(initialNotice), main);

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setSearch(true);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);

  function navigate(next: View, agentId = selected) {
    setVisited((previous) => (previous.has(next) ? previous : new Set([...previous, next])));
    setTrail((previous) =>
      next === previous.views[previous.index]?.view &&
      agentId === previous.views[previous.index]?.selected
        ? previous
        : {
            views: [
              ...previous.views.slice(0, previous.index + 1),
              { view: next, selected: agentId },
            ],
            index: previous.index + 1,
          },
    );
  }

  function openWork(id: string) {
    setFleetOpen(false);
    navigate("work", id);
  }

  function openFile(id: string) {
    setFileTarget({ id });
    navigate("library");
  }

  function decideBrief(state: BriefDecision["state"]) {
    setDecisions((previous) => {
      const last = previous[0]?.state;
      if (last === "approved" || last === state) return previous;
      return [recordDecision(state), ...previous];
    });
  }

  function gazeFor(id: string): Y.GazeState {
    if (id === "kai") return gateState === "approved" ? "done" : "waiting";
    if (id === "sol" && review === "running") return "working";
    return "ready";
  }

  const fleetRuns = buildFleetRuns(items, gateState, review, gazeFor);
  const activity = briefActivity(fleetRuns, gateState, review);
  const currentAgent = items.find((item) => item.id === selected);

  function createAgent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!name) return;
    const next: AgentRecord = {
      id: crypto.randomUUID(),
      name,
      role: "Studio agent",
      topic: "No assignment",
      time: "",
      summary: "No work recorded yet.",
      art: name,
    };
    setItems((previous) => [...previous, next]);
    openWork(next.id);
    setCreateOpen(false);
  }

  function revealColleague(id: string) {
    setSpotlight(id);
    navigate("overview");
    requestAnimationFrame(() => {
      main.current
        ?.querySelector<HTMLButtonElement>(".studio-company [aria-pressed=true]")
        ?.focus();
    });
  }

  const workspaceMenuItems: Y.ActionMenuItem[] = [
    { id: "previous", label: "Previous view", disabled: trail.index === 0 },
    { id: "next", label: "Next view", disabled: trail.index >= trail.views.length - 1 },
    ...workspaces.map((name) => ({ id: `workspace:${name}`, label: name })),
    { id: "add", label: "Add sample workspace" },
    { id: "settings", label: "Workspace settings" },
    { id: "restart", label: "Restart sample", tone: "danger", separatorBefore: true },
    {
      id: "remove",
      label: "Remove sample workspace",
      tone: "danger",
      disabled: server === "Sourdough Studio",
    },
  ];

  function handleWorkspaceMenu(id: string) {
    setNotice("");
    if (id === "previous")
      setTrail((previous) => ({ ...previous, index: Math.max(0, previous.index - 1) }));
    else if (id === "next")
      setTrail((previous) => ({
        ...previous,
        index: Math.min(previous.views.length - 1, previous.index + 1),
      }));
    else if (id === "add") setManage(true);
    else if (id === "settings") navigate("settings");
    else if (id === "restart") setRestart(true);
    else if (id === "remove") setRemove(true);
    else if (id.startsWith("workspace:")) setServer(id.slice("workspace:".length));
  }

  // A local preview must not start a second viewport wipe when the host changes.
  const [previewRevision, setPreviewRevision] = useState(0);
  function changeScheme(next: typeof scheme) {
    if ((next ?? appearance) !== (scheme ?? appearance)) setPreviewRevision((n) => n + 1);
    setScheme(next);
  }

  const activeAgent = view === "work" ? currentAgent : undefined;
  const pageKey = activeAgent ? `work:${activeAgent.id}` : view;
  const panelContext: StudioPanelContext = {
    view,
    spotlight,
    setSpotlight,
    fleetRuns,
    items,
    currentAgent,
    decisions,
    gateState,
    review,
    setReview,
    files,
    setFiles,
    fileTarget,
    schedule,
    activity,
    releaseDraft,
    setReleaseDraft,
    savedReleaseNotes,
    setSavedReleaseNotes,
    displayName,
    setDisplayName,
    onDecision: decideBrief,
    openWork,
    openFile,
    changeScheme,
  };

  return (
    <Y.Yogurt appearance={scheme ?? appearance} className="studio-demo">
      <Y.CausalShutter mode="dither" triggerKey={previewRevision}>
        <Y.SidebarLayout
          className="studio-layout"
          label="Studio navigation"
          width="12rem"
          drawerAt={860}
          variant="flat"
          collapse="hide"
          navigation={
            <>
              <Y.SidebarHeader>
                <Y.Inline justify="between" className="studio-brand-bar">
                  <Y.Inline wrap={false}>
                    <Y.ProjectMark project="sourdough" size={26} label="" />
                    <Y.Text variant="card">
                      <Y.CausalShutter triggerKey={server}>
                        {server === "Sourdough Studio" ? "Sourdough" : server}
                      </Y.CausalShutter>
                    </Y.Text>
                  </Y.Inline>
                  <span data-sidebar-dismiss="">
                    <Y.IconButton
                      emphasis="soft"
                      icon="plus"
                      label="New agent"
                      onClick={() => setCreateOpen(true)}
                    />
                  </span>
                </Y.Inline>
              </Y.SidebarHeader>
              <div className="studio-search-row" data-sidebar-dismiss="">
                <Y.Button
                  emphasis="quiet"
                  className="studio-kbd-trigger"
                  aria-label="Search"
                  onClick={() => setSearch(true)}
                >
                  <Y.Icon name="search" /> Search <Y.Text as="kbd">⌘K</Y.Text>
                </Y.Button>
              </div>
              <Y.SidebarContent label="Studio sections">
                <Y.SidebarGroup label="Workspace">
                  {workspaceViews
                    .filter((item) => primaryWorkspaceIds.includes(item.id))
                    .map((item) => (
                      <Y.SidebarItem
                        key={item.id}
                        label={item.label}
                        icon={<Y.Icon name={item.icon} />}
                        active={view === item.id}
                        onSelect={() => navigate(item.id)}
                      />
                    ))}
                </Y.SidebarGroup>

                <Y.SidebarGroup label="System">
                  {workspaceViews
                    .filter((item) => systemViewIds.includes(item.id))
                    .map((item) => (
                      <Y.SidebarItem
                        key={item.id}
                        label={item.label}
                        icon={<Y.Icon name={item.icon} />}
                        active={view === item.id}
                        onSelect={() => navigate(item.id)}
                      />
                    ))}
                </Y.SidebarGroup>
              </Y.SidebarContent>
              <Y.SidebarFooter>
                <Y.Inline justify="between" className="studio-rail-footer">
                  <Y.Text variant="label">{displayName}</Y.Text>
                  <Y.Text variant="meta">Sample</Y.Text>
                </Y.Inline>
              </Y.SidebarFooter>
            </>
          }
        >
          <div className="studio-main" ref={main} tabIndex={-1}>
            <header className="studio-toolbar">
              <Y.Inline className="studio-toolbar-lead">
                <span className="studio-sidebar-toggle-slot">
                  <Y.SidebarTrigger label="Browse workspace" />
                </span>
                <StudioTitle
                  view={view}
                  activeAgent={activeAgent}
                  state={gazeFor(selected)}
                  pageKey={pageKey}
                />
                <Y.Inline className="studio-workspace-menu">
                  {view !== "overview" && (
                    <>
                      <Y.FleetStrip
                        label="Fleet"
                        runs={fleetRuns}
                        selectedRunId={selected}
                        open={fleetOpen}
                        onOpenChange={setFleetOpen}
                        onSelectRun={openWork}
                        placement="toolbar"
                      />
                      <Y.Button
                        aria-label="Back to overview"
                        emphasis="quiet"
                        onClick={() => navigate("overview")}
                      >
                        <Y.Icon name="back" size={14} />
                        <span className="studio-back-label">Back to overview</span>
                      </Y.Button>
                    </>
                  )}
                  <Y.ActionMenu
                    label="Workspace menu"
                    triggerVariant="more"
                    items={workspaceMenuItems}
                    onSelect={handleWorkspaceMenu}
                  />
                </Y.Inline>
              </Y.Inline>
            </header>
            {notice && (
              <Y.Text className="studio-workspace-note" variant="help" role="status">
                {notice}
              </Y.Text>
            )}
            {workspaceViews.map((item) => (
              <section
                key={item.id}
                hidden={item.id !== view}
                aria-label={item.label}
                className="studio-view"
                data-view={item.id}
              >
                <Y.CausalShutter
                  className="studio-arrival"
                  triggerKey={item.id === view ? pageKey : ""}
                >
                  {mountedViews.has(item.id) ? renderStudioPanel(item.id, panelContext) : null}
                </Y.CausalShutter>
              </section>
            ))}
          </div>
        </Y.SidebarLayout>
      </Y.CausalShutter>

      {search && (
        <StudioSearch
          items={items}
          files={files}
          schedule={schedule}
          navigate={navigate}
          openWork={openWork}
          openFile={openFile}
          revealColleague={revealColleague}
          close={() => setSearch(false)}
        />
      )}

      <WorkspaceModals
        createOpen={createOpen}
        onCreateOpenChange={setCreateOpen}
        onCreateAgent={createAgent}
        manage={manage}
        onManageChange={setManage}
        onAddWorkspace={(name) => {
          setWorkspaces((previous) => [...new Set([...previous, name])]);
          setServer(name);
        }}
        restart={restart}
        remove={remove}
        onCloseConfirm={() => {
          setRestart(false);
          setRemove(false);
        }}
        onConfirmAction={() => {
          if (restart) {
            onRestartSample();
            return;
          }
          setWorkspaces((previous) => previous.filter((name) => name !== server));
          setServer("Sourdough Studio");
          setNotice("Sample workspace removed.");
          setRestart(false);
          setRemove(false);
        }}
      />
    </Y.Yogurt>
  );
}

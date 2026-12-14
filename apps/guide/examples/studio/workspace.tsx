import * as Y from "@openboa/yogurt";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type ActivitySelection, CompanyActivity } from "./activity";
import { companyRoster } from "./company";
import {
  type AgentRecord,
  type BriefDecision,
  brief,
  options,
  type ReviewState,
  recordDecision,
  studioAgents,
  studioFiles,
  type View,
  workspaceViews,
} from "./fixtures";
import { Schedule, Tasks, Usage, useSchedule, Workflows } from "./operations";
import { Customers, Library } from "./records";
import { Connections, Help, Settings } from "./settings";
import {
  buildKaiToolSteps,
  type GateState,
  KaiGateCard,
  type SavedReleaseDraft,
  WorkDetail,
} from "./work";

const primaryWorkspaceIds: readonly View[] = [
  "overview",
  "tasks",
  "workflows",
  "schedule",
  "library",
  "usage",
];
const systemViewIds: readonly View[] = ["customers", "extensions", "providers", "settings", "help"];
const searchKinds = ["All", "Agents", "Files", "Views", "Routines"];

function parseVariant(variant: string): {
  form?: Y.LivingCultureForm;
  pigment?: Y.LivingCulturePigment;
} {
  const [rawForm, rawPigment] = variant.split("-");
  return {
    form: Y.LIVING_CULTURE_FORMS.find((item) => item === rawForm),
    pigment: Y.LIVING_CULTURE_PIGMENTS.find((item) => item === rawPigment),
  };
}

interface StudioRun extends Y.FleetRunSummary {
  readonly source: AgentRecord & { run: NonNullable<AgentRecord["run"]> };
}

function summarizeBotRun(bot: AgentRecord, gateState: GateState, review: ReviewState): string {
  if (bot.id === "kai") {
    if (gateState === "approved") return "Brief approved with REG-04 excluded";
    if (gateState === "held") return "REG-04 held pending timestamp";
  }
  if (bot.id === "sol") {
    if (review !== "running") return `Observation review ${review}`;
    return gateState === "approved"
      ? "Checking the delayed station entry"
      : "Sharing observation checks with Kai";
  }
  return bot.run?.title ?? bot.summary;
}

function buildFleetRuns(
  items: readonly AgentRecord[],
  gateState: GateState,
  review: ReviewState,
  gazeFor: (id: string) => Y.GazeState,
): StudioRun[] {
  return items
    .filter((bot): bot is StudioRun["source"] => !!bot.run)
    .map((bot) => {
      const { form, pigment } = parseVariant(bot.art);
      return {
        id: bot.id,
        agentId: bot.id,
        source: bot,
        form,
        pigment: bot.color ?? pigment,
        name: bot.name,
        roleLabel: bot.role,
        state: gazeFor(bot.id),
        summary: summarizeBotRun(bot, gateState, review),
        elapsed: bot.id === "kai" ? "414ms" : bot.id === "sol" ? "268ms" : bot.time,
        needsAction: bot.id === "kai" && gateState === "pending",
      };
    });
}

function runAvatar(run: Y.FleetRunSummary, size: number, animated = false) {
  return (
    <Y.LivingCultureAvatar
      seed={run.agentId}
      form={run.form}
      pigment={run.pigment}
      size={size}
      state={run.state}
      animated={animated}
      label=""
    />
  );
}

function briefActivity(runs: readonly StudioRun[], gateState: GateState, review: ReviewState) {
  const transfers: Y.AgentMeshEdge[] =
    gateState === "approved"
      ? []
      : [
          {
            id: "observation-review",
            from: "sol",
            to: "kai",
            kind: "peer_review",
            active: review === "running",
            label: "Observation checks for the brief",
          },
          {
            id: "release",
            from: "kai",
            to: "noa",
            kind: "blocker",
            label: "Release notes await the brief",
          },
        ];
  const nodes = (animated: boolean): Y.AgentPulseNode[] =>
    runs.map((run) => ({
      id: run.id,
      name: run.name,
      role: run.roleLabel,
      statusLabel: run.summary,
      state: run.state,
      avatar: runAvatar(run, 36, animated),
    }));
  return { nodes, transfers };
}

function WorkOverview({
  visible,
  selection,
  runs,
  unassigned,
  decisions,
  files,
  activity,
  onDecision,
  openWork,
}: {
  visible: boolean;
  selection: ActivitySelection;
  runs: readonly StudioRun[];
  unassigned: readonly AgentRecord[];
  decisions: readonly BriefDecision[];
  files: typeof studioFiles;
  activity: ReturnType<typeof briefActivity>;
  onDecision: (state: BriefDecision["state"]) => void;
  openWork: (id: string) => void;
}) {
  const [inspect, setInspect] = useState<string | null>(null);
  const gateState = decisions[0]?.state ?? "pending";
  const records = [
    ...decisions.map(({ title, receipt }) => ({
      id: receipt.id,
      title,
      actor: { name: "You", avatar: <Y.Icon name="person" /> },
      topic: "Morning brief",
      evidence: <Y.Receipt record={receipt} />,
    })),
    ...runs.map((run) => ({
      ...run.source.run,
      actor: { name: run.name, avatar: runAvatar(run, 22) },
      topic: run.source.topic,
      evidence:
        run.source.run.id === brief.runId ? (
          <Y.ExecutionTimeline
            label="Source checks"
            steps={buildKaiToolSteps(files)}
            streamState="complete"
          />
        ) : (
          <Y.Text>{run.source.summary}</Y.Text>
        ),
    })),
  ];
  const inspected = records.find((entry) => entry.id === inspect);
  return (
    <div className="studio-overview">
      {visible && (
        <div className="studio-brief">
          <KaiGateCard
            decision={decisions[0]}
            onDecision={onDecision}
            onInspectBrief={() => setInspect(brief.runId)}
            overview
          />
          <div className="studio-brief-owner">
            <Y.Inline align="center" gap={6}>
              <Y.AgentAvatar
                agent="arch-sage"
                size={26}
                state={gateState === "approved" ? "done" : "waiting"}
                label=""
              />
              <Y.Text variant="help">Kai · Research lead</Y.Text>
            </Y.Inline>
            <Y.Button emphasis="quiet" size="compact" onClick={() => openWork("kai")}>
              View Kai’s work <Y.Icon name="arrow" />
            </Y.Button>
          </div>
        </div>
      )}
      <CompanyActivity
        selection={selection}
        visible={visible}
        brief={(playing) => [
          ...activity.nodes(playing),
          ...unassigned.map((item) => ({
            id: item.id,
            name: item.name,
            agent: item.art,
            role: item.role,
            statusLabel: item.topic,
          })),
        ]}
        transfers={activity.transfers}
        openWork={openWork}
        assignments={records.map(({ id, actor, title, topic }) => (
          <Y.WorkEvent
            key={id}
            variant="log"
            actor={actor}
            event={{ id, title, kind: "task", reference: id }}
            actions={
              <Y.Text className="studio-department" variant="help">
                {topic}
              </Y.Text>
            }
            onOpen={setInspect}
          />
        ))}
      />
      {visible && inspected && (
        <Y.Dialog
          title={
            inspected.id === brief.runId ? `Morning brief · rev ${brief.revision}` : inspected.topic
          }
          open
          onOpenChange={(open) => {
            if (!open) setInspect(null);
          }}
        >
          <Y.Stack gap={12}>
            <Y.Text variant="help">
              {inspected.actor.name} · {inspected.title}
            </Y.Text>
            {inspected.evidence}
          </Y.Stack>
        </Y.Dialog>
      )}
    </div>
  );
}

function StudioSearch({
  items,
  files,
  schedule,
  navigate,
  openWork,
  openFile,
  revealColleague,
  close,
}: {
  items: AgentRecord[];
  files: typeof studioFiles;
  schedule: ReturnType<typeof useSchedule>;
  navigate: (view: View) => void;
  openWork: (id: string) => void;
  openFile: (id: string) => void;
  revealColleague: (id: string) => void;
  close: () => void;
}) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const baseSearchItems = [
    ...workspaceViews
      .filter((item) => item.id !== "work")
      .map((item) => ({
        id: item.id,
        title: item.label,
        kind: "Views",
        open: () => navigate(item.id),
      })),
    ...items.map((item) => ({
      id: item.id,
      title: item.name,
      kind: "Agents",
      open: () => openWork(item.id),
    })),
    ...schedule.events.map((routine) => ({
      id: routine.id,
      title: routine.title,
      kind: "Routines",
      open: () => {
        if (!schedule.editing) schedule.setDate(routine.date);
        navigate("schedule");
      },
      detail: `${routine.date} · ${routine.time} UTC · ${routine.agent}`,
    })),
  ];
  const fileSearchItems = files.map((item) => ({
    id: item.id,
    title: item.name,
    kind: "Files",
    open: () => openFile(item.id),
  }));
  const companySearchItems = companyRoster.map((person) => ({
    id: person.id,
    title: person.name,
    kind: "Agents",
    open: () => revealColleague(person.id),
  }));
  const matches: { id: string; title: string; kind: string; detail?: string; open: () => void }[] =
    [...baseSearchItems, ...fileSearchItems, ...companySearchItems].filter(
      (item) =>
        (kind === "All" || item.kind === kind) &&
        item.title.toLowerCase().includes(query.toLowerCase()),
    );

  return (
    <Y.Dialog
      title="Search workspace"
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Y.Stack gap={12}>
        <Y.SearchField
          label="Search agents, files, views and routines"
          value={query}
          onValueChange={setQuery}
        />
        <Y.SegmentedControl
          label="Match type"
          options={options(...searchKinds)}
          value={kind}
          onValueChange={setKind}
        />
        {matches.length ? (
          <Y.ScrollArea label="Search results" className="studio-search-results">
            <Y.List label="Matching items">
              {matches.map((item) => (
                <Y.ListRow
                  key={`${item.kind}/${item.id}`}
                  title={item.title}
                  description={item.detail ?? item.kind}
                  leading={
                    item.kind === "Agents" ? (
                      <Y.AgentAvatar
                        agent={items.find((person) => person.id === item.id)?.art ?? item.id}
                        animated={false}
                        label=""
                        size={24}
                      />
                    ) : undefined
                  }
                  onActivate={() => {
                    item.open();
                    close();
                  }}
                />
              ))}
            </Y.List>
          </Y.ScrollArea>
        ) : (
          <Y.EmptyResult
            query={query || kind}
            onClear={() => {
              setQuery("");
              setKind("All");
            }}
          />
        )}
      </Y.Stack>
    </Y.Dialog>
  );
}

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
    <Y.Heading level={2} className="studio-view-title">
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

export function StudioWorkspace({
  appearance,
  material = "neutral",
}: {
  appearance: "light" | "dark";
  material?: Y.Material;
}) {
  const [sessionId, setSessionId] = useState(0);
  return (
    <StudioWorkspaceSession
      key={sessionId}
      appearance={appearance}
      material={material}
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

interface StudioPanelContext {
  readonly view: View;
  readonly spotlight: string | null;
  readonly setSpotlight: (id: string | null) => void;
  readonly fleetRuns: readonly StudioRun[];
  readonly items: readonly AgentRecord[];
  readonly currentAgent: AgentRecord | undefined;
  readonly decisions: readonly BriefDecision[];
  readonly gateState: GateState;
  readonly review: ReviewState;
  readonly setReview: (state: ReviewState) => void;
  readonly files: typeof studioFiles;
  readonly setFiles: React.Dispatch<React.SetStateAction<typeof studioFiles>>;
  readonly fileTarget: { id: string } | undefined;
  readonly schedule: ReturnType<typeof useSchedule>;
  readonly activity: ReturnType<typeof briefActivity>;
  readonly releaseDraft: string | undefined;
  readonly setReleaseDraft: (value: string | undefined) => void;
  readonly savedReleaseNotes: SavedReleaseDraft | undefined;
  readonly setSavedReleaseNotes: React.Dispatch<
    React.SetStateAction<SavedReleaseDraft | undefined>
  >;
  readonly displayName: string;
  readonly setDisplayName: (name: string) => void;
  readonly onDecision: (state: BriefDecision["state"]) => void;
  readonly openWork: (id: string) => void;
  readonly openFile: (id: string) => void;
  readonly changeScheme: (next: "light" | "dark" | undefined) => void;
}

function renderStudioPanel(viewId: View, ctx: StudioPanelContext): ReactNode {
  switch (viewId) {
    case "overview":
      return (
        <WorkOverview
          visible={ctx.view === "overview"}
          selection={{ value: ctx.spotlight, onChange: ctx.setSpotlight }}
          runs={ctx.fleetRuns}
          unassigned={ctx.items.filter((item) => !item.run)}
          decisions={ctx.decisions}
          files={ctx.files}
          activity={ctx.activity}
          onDecision={ctx.onDecision}
          openWork={ctx.openWork}
        />
      );
    case "work":
      return ctx.currentAgent ? (
        <WorkDetail
          item={ctx.currentAgent}
          decision={ctx.decisions[0]}
          onDecision={ctx.onDecision}
          review={ctx.review}
          setReview={ctx.setReview}
          files={ctx.files}
          onOpenFile={ctx.openFile}
          draft={ctx.releaseDraft}
          setDraft={ctx.setReleaseDraft}
          savedDraft={ctx.savedReleaseNotes}
          setSavedDraft={ctx.setSavedReleaseNotes}
        />
      ) : (
        <Y.EmptyResult title="Work unavailable">Find an agent in the overview.</Y.EmptyResult>
      );
    case "tasks":
      return (
        <Tasks
          agents={ctx.items}
          gateState={ctx.gateState}
          review={ctx.review}
          onOpenWork={ctx.openWork}
          contributors={
            ctx.view === "tasks" && (
              <Y.AgentMesh
                className="studio-task-contributors"
                label="Morning brief contributors"
                variant="pulse"
                nodes={ctx.activity.nodes(true)}
                edges={ctx.activity.transfers}
                onOpenNode={ctx.openWork}
              />
            )
          }
        />
      );
    case "workflows":
      return <Workflows />;
    case "schedule":
      return <Schedule agents={ctx.items} schedule={ctx.schedule} />;
    case "library":
      return (
        <Library
          agents={ctx.items}
          files={ctx.files}
          target={ctx.fileTarget}
          onRemove={(ids) =>
            ctx.setFiles((previous) => previous.filter((item) => !ids.includes(item.id)))
          }
        />
      );
    case "usage":
      return <Usage />;
    case "customers":
      return <Customers />;
    case "extensions":
      return <Connections />;
    case "providers":
      return <Connections providers />;
    case "settings":
      return (
        <Settings
          displayName={ctx.displayName}
          onDisplayNameChange={ctx.setDisplayName}
          onAppearance={ctx.changeScheme}
        />
      );
    case "help":
      return <Help />;
  }
}

function WorkspaceModals({
  createOpen,
  onCreateOpenChange,
  onCreateAgent,
  manage,
  onManageChange,
  onAddWorkspace,
  restart,
  remove,
  onCloseConfirm,
  onConfirmAction,
}: {
  createOpen: boolean;
  onCreateOpenChange: (open: boolean) => void;
  onCreateAgent: (event: React.FormEvent<HTMLFormElement>) => void;
  manage: boolean;
  onManageChange: (open: boolean) => void;
  onAddWorkspace: (name: string) => void;
  restart: boolean;
  remove: boolean;
  onCloseConfirm: () => void;
  onConfirmAction: () => void;
}) {
  return (
    <>
      <Y.Dialog title="New agent" open={createOpen} onOpenChange={onCreateOpenChange}>
        {createOpen && (
          <form onSubmit={onCreateAgent}>
            <Y.Stack gap={12}>
              <Y.TextField label="Name" name="name" required />
              <Y.Button type="submit" tone="brand">
                Create agent
              </Y.Button>
            </Y.Stack>
          </form>
        )}
      </Y.Dialog>

      <Y.Dialog title="Add sample workspace" open={manage} onOpenChange={onManageChange}>
        {manage && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
              if (name) {
                onAddWorkspace(name);
                onManageChange(false);
              }
            }}
          >
            <Y.Stack gap={12}>
              <Y.TextField label="Workspace name" name="name" required />
              <Y.Button type="submit" tone="brand">
                Add workspace
              </Y.Button>
            </Y.Stack>
          </form>
        )}
      </Y.Dialog>

      <Y.Dialog
        title={restart ? "Restart sample workspace?" : "Remove sample workspace?"}
        open={restart || remove}
        onOpenChange={(open) => {
          if (!open) onCloseConfirm();
        }}
      >
        <Y.Stack gap={12}>
          <Y.Text>
            {restart
              ? "This resets decisions, drafts, files, and views back to the initial sample state."
              : "This removes the workspace from the example menu."}
          </Y.Text>
          <Y.ButtonGroup label="Workspace decision">
            <Y.Button emphasis="soft" onClick={onCloseConfirm}>
              Cancel
            </Y.Button>
            <Y.Button tone="danger" onClick={onConfirmAction}>
              {restart ? "Restart sample" : "Remove workspace"}
            </Y.Button>
          </Y.ButtonGroup>
        </Y.Stack>
      </Y.Dialog>
    </>
  );
}

function StudioWorkspaceSession({
  appearance,
  material,
  initialNotice,
  onRestartSample,
}: {
  appearance: "light" | "dark";
  material: Y.Material;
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
  const requestedScheme = useRef<typeof scheme>(undefined);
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

  function changeScheme(next: typeof scheme) {
    requestedScheme.current = next;
    const target = next ?? appearance;
    if (target === (scheme ?? appearance)) {
      setScheme(next);
      return;
    }
    Y.runViewportShutter(
      () => {
        if (requestedScheme.current === next) flushSync(() => setScheme(next));
      },
      {
        direction: target === "dark" ? "rtl" : "ltr",
      },
    );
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
    <Y.Yogurt appearance={scheme ?? appearance} material={material} className="studio-demo">
      <Y.SidebarLayout
        label="Studio navigation"
        width="12rem"
        compactAt={860}
        variant="flat"
        collapse="hide"
        navigation={
          <>
            <Y.SidebarHeader>
              <Y.Inline
                justify="between"
                align="center"
                gap={8}
                wrap={false}
                className="studio-brand-bar"
              >
                <Y.Inline gap={8} align="center" wrap={false}>
                  <Y.ProjectMark project="sourdough" size={26} label="" />
                  <Y.Text className="studio-brand-title">
                    <Y.CausalShutter triggerKey={server}>
                      {server === "Sourdough Studio" ? "Sourdough" : server}
                    </Y.CausalShutter>
                  </Y.Text>
                </Y.Inline>
                <span data-sidebar-dismiss="">
                  <Y.IconButton
                    size="compact"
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
                size="compact"
                className="studio-kbd-trigger"
                aria-label="Search"
                onClick={() => setSearch(true)}
              >
                <Y.Icon name="search" /> Search <kbd>⌘K</kbd>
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
              <Y.Inline justify="between" align="center" gap={8} className="studio-rail-footer">
                <Y.Text className="studio-rail-user">{displayName}</Y.Text>
                <Y.Text variant="meta">Sample</Y.Text>
              </Y.Inline>
            </Y.SidebarFooter>
          </>
        }
      >
        <div className="studio-main" ref={main} tabIndex={-1}>
          <header className="studio-toolbar">
            <Y.Inline className="studio-toolbar-lead" gap={6}>
              <span className="studio-sidebar-toggle-slot">
                <Y.SidebarTrigger size="compact" label="Browse workspace" />
              </span>
              <StudioTitle
                view={view}
                activeAgent={activeAgent}
                state={gazeFor(selected)}
                pageKey={pageKey}
              />
              <Y.Inline className="studio-workspace-menu" gap={6}>
                {view !== "overview" && (
                  <>
                    <Y.FleetStrip
                      label="Fleet"
                      runs={fleetRuns}
                      selectedRunId={selected}
                      open={fleetOpen}
                      onOpenChange={setFleetOpen}
                      onSelectRun={openWork}
                      className="studio-fleet-trigger"
                    />
                    <Y.Button
                      className="studio-back"
                      aria-label="Back to overview"
                      emphasis="quiet"
                      size="compact"
                      onClick={() => navigate("overview")}
                    >
                      <Y.Icon name="arrow" size={14} />
                      <span className="studio-back-label">Back to overview</span>
                    </Y.Button>
                  </>
                )}
                <Y.ActionMenu
                  label="Workspace menu"
                  triggerVariant="more"
                  triggerSize="compact"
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

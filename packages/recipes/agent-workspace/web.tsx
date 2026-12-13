"use client";

import {
  AgentAvatar,
  AgentRow,
  type AgentSummary,
  agentPresenceLabels,
  Button,
  CausalShutter,
  Heading,
  IconButton,
  Popover,
  SearchField,
  Stack,
  Text,
} from "@openboa/yogurt";
import { Fragment, type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";

type RenderAgent = (agent: AgentSummary) => ReactNode;

interface WorkspaceDetailProps {
  agent: AgentSummary | undefined;
  picker: ReactNode;
  onShowOverview: AgentWorkspaceProps["onShowOverview"];
  renderRuntime: AgentWorkspaceProps["renderRuntime"];
  children: ReactNode;
}

function useInspector(agentId: string | undefined) {
  const [inspectedId, setInspectedId] = useState<string>();
  const open = inspectedId !== undefined && inspectedId === agentId;
  if (inspectedId !== undefined && !open) setInspectedId(undefined);
  return [open, (value: boolean) => setInspectedId(value ? agentId : undefined)] as const;
}

function WorkspaceDetail({
  agent,
  picker,
  onShowOverview,
  renderRuntime,
  children,
}: WorkspaceDetailProps) {
  const headingId = useId();
  const inspectorId = useId();
  const inspectorButton = useRef<HTMLButtonElement>(null);
  const [inspectorOpen, setInspectorOpen] = useInspector(agent?.id);
  const title = agent?.name ?? "Work overview";
  const runtime = agent && inspectorOpen && renderRuntime?.(agent);
  const avatar =
    agent?.avatar ??
    (agent?.art && <AgentAvatar agent={agent.art} size={24} state={agent.state} />);
  return (
    <section aria-labelledby={headingId} className="yg-agent-detail">
      <div className="yg-agent-detail-grid" data-inspector={!!runtime}>
        <header className="yg-agent-detail-header">
          {agent && onShowOverview && (
            <IconButton
              label="Back to work overview"
              icon="back"
              size="compact"
              onClick={onShowOverview}
            />
          )}
          {avatar && (
            <span className="yg-agent-detail-art" aria-hidden="true">
              {avatar}
            </span>
          )}
          <div className="yg-agent-detail-identity">
            <CausalShutter triggerKey={title}>
              <Heading id={headingId} data-agent-heading="" level={4} tabIndex={-1}>
                {title}
              </Heading>
            </CausalShutter>
            {agent && (
              <Text variant="help" role="status">
                {agent.role ? `${agent.role} · ` : ""}
                {agentPresenceLabels[agent.state]}
              </Text>
            )}
          </div>
          {picker}
          {agent && renderRuntime && (
            <Button
              ref={inspectorButton}
              emphasis="soft"
              size="compact"
              aria-expanded={inspectorOpen}
              aria-controls={inspectorId}
              onClick={() => setInspectorOpen(!inspectorOpen)}
            >
              {inspectorOpen ? "Hide computer" : "Computer"}
            </Button>
          )}
        </header>
        {agent && renderRuntime && (
          <aside
            id={inspectorId}
            className="yg-agent-inspector"
            aria-label="Computer inspector"
            hidden={!runtime}
          >
            {runtime && (
              <>
                <header className="yg-agent-inspector-head">
                  <Heading level={5}>Computer</Heading>
                  <IconButton
                    label="Close computer"
                    icon="close"
                    size="compact"
                    onClick={() => {
                      setInspectorOpen(false);
                      inspectorButton.current?.focus();
                    }}
                  />
                </header>
                <div className="yg-agent-inspector-body">{runtime}</div>
              </>
            )}
          </aside>
        )}
        <div className="yg-agent-work">
          <CausalShutter mode="dither" triggerKey={agent?.id ?? 0}>
            <Fragment key={agent?.id}>{children}</Fragment>
          </CausalShutter>
        </div>
      </div>
    </section>
  );
}

function groupRoster(agents: readonly AgentSummary[], term: string) {
  const pinned: AgentSummary[] = [];
  const grouped = new Map<string, AgentSummary[]>();
  for (const agent of agents) {
    const searchable = [agent.name, agent.role, agent.group].join(" ").toLocaleLowerCase("en");
    if (!searchable.includes(term)) continue;
    if (agent.pinned) {
      pinned.push(agent);
    } else {
      const group = agent.group ?? "";
      const groupAgents = grouped.get(group) ?? [];
      groupAgents.push(agent);
      grouped.set(group, groupAgents);
    }
  }
  return [
    ...(pinned.length ? [{ key: "pinned", title: "Pinned", agents: pinned }] : []),
    ...Array.from(grouped, ([title, groupAgents]) => ({
      key: `group-${title}`,
      title,
      agents: groupAgents,
    })),
  ];
}

/** The host owns selection, evidence and edits, scoped to the agent and work item. */
export type AgentWorkspaceProps = {
  agents: readonly AgentSummary[];
  currentId?: string | undefined;
  onSelectAgent: (id: string) => void;
  overview?: ReactNode;
  onShowOverview?: () => void;
  renderRuntime?: RenderAgent;
  renderWork: RenderAgent;
};

export function AgentWorkspace({
  agents,
  currentId,
  onSelectAgent,
  overview,
  onShowOverview,
  renderWork,
  renderRuntime,
}: AgentWorkspaceProps) {
  const workspace = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [rosterOpen, setRosterOpen] = useState(false);
  const current = agents.find((agent) => agent.id === currentId);
  const hasOverview = overview != null && typeof overview !== "boolean";
  const detailKey = current?.id ?? hasOverview;
  const previousKey = useRef(detailKey);
  const hasContent = detailKey !== false;
  const term = query.trim().toLocaleLowerCase("en");
  const sections = rosterOpen || !hasContent ? groupRoster(agents, term) : [];

  useLayoutEffect(() => {
    if (previousKey.current === detailKey) return;
    previousKey.current = detailKey;
    workspace.current?.querySelector<HTMLElement>("[data-agent-heading]")?.focus();
  }, [detailKey]);

  const choices = (
    <nav aria-label="Agent roster" className="yg-agent-roster">
      <Stack gap={8}>
        <SearchField
          label="Find an agent"
          placeholder="Find an agent"
          hiddenLabel
          size="compact"
          value={query}
          onValueChange={setQuery}
        />
        {sections.length === 0 && (
          <Stack gap={8} className="yg-agent-empty">
            <Text variant="help">{term ? "No matching agents." : "No agents available."}</Text>
            {term && (
              <Button emphasis="soft" onClick={() => setQuery("")}>
                Show all agents
              </Button>
            )}
          </Stack>
        )}
        {sections.map((section) => (
          <section
            key={section.key}
            className="yg-agent-group"
            aria-label={section.title || "Available agents"}
          >
            {section.title && <h4>{section.title}</h4>}
            <ul>
              {section.agents.map((agent) => (
                <li key={agent.id}>
                  <AgentRow
                    agent={agent}
                    current={agent.id === current?.id}
                    onSelect={(id) => {
                      setRosterOpen(false);
                      setQuery("");
                      onSelectAgent(id);
                    }}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Stack>
    </nav>
  );

  return (
    <section
      ref={workspace}
      aria-label="Agent workspace"
      className="yg-agent-workspace"
      data-has-agent={!!current}
      data-has-content={hasContent}
    >
      {hasContent ? (
        <WorkspaceDetail
          agent={current}
          picker={
            <Popover
              key={current?.id}
              label="Browse agents"
              align="end"
              open={rosterOpen}
              onOpenChange={(open) => {
                setRosterOpen(open);
                if (!open) setQuery("");
              }}
              trigger={
                <IconButton label="Browse agents" size="compact" icon="search" emphasis="quiet" />
              }
            >
              {choices}
            </Popover>
          }
          onShowOverview={hasOverview ? onShowOverview : undefined}
          renderRuntime={renderRuntime}
        >
          {current ? renderWork(current) : overview}
        </WorkspaceDetail>
      ) : (
        <Stack gap={8} className="yg-agent-empty">
          <Heading level={4}>Agents</Heading>
          {choices}
        </Stack>
      )}
    </section>
  );
}

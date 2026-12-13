"use client";

import {
  AgentAvatar,
  AgentMesh,
  AgentRow,
  type AgentSummary,
  Button,
  CausalShutter,
  RuntimePanel,
  type RuntimeState,
  Stack,
  Status,
  Text,
  WorkEvent,
  type WorkEventRecord,
} from "@openboa/yogurt";
import { useLayoutEffect, useRef, useState } from "react";
import samples from "../../../catalog/specimens/components.json";
import { AgentWorkspace } from "../../../packages/recipes/agent-workspace/web";
import { type DirectionDraft, WorkDirection } from "../../../packages/recipes/work-direction/web";

const releaseReview: WorkEventRecord = {
  id: "release-notes-review",
  kind: "review",
  title: samples["agent-row"].preview,
  time: samples["agent-row"].time,
  dateTime: "2026-11-20T09:41:00+09:00",
};
const handoff: WorkEventRecord = {
  id: "november-exceptions",
  kind: "handoff",
  title: "Sending the list of missing November readings to Kai for release review.",
  time: "9:42 AM",
  dateTime: "2026-11-20T09:42:00+09:00",
  state: "running",
};

const kai: AgentSummary = {
  id: "kai",
  name: samples["agent-row"].name,
  art: "Kai",
  role: "Release lead",
  state: "waiting",
  preview: releaseReview.title,
  time: releaseReview.time,
  dateTime: releaseReview.dateTime,
  pinned: true,
};
const sol: AgentSummary = {
  id: "sol",
  name: "Sol",
  art: "Sol",
  role: "Research lead",
  state: "working",
  preview: handoff.title,
  time: handoff.time,
  dateTime: handoff.dateTime,
  group: "Sourdough",
};
const observations = [
  { agent: kai, event: releaseReview },
  { agent: sol, event: handoff },
];

const notes = {
  release: {
    field: "Release note",
    text: "Keep the rollout on hold until both checklist entries are reviewed.",
    scope: "Only the release draft changes. Publishing stays on hold.",
  },
  records: {
    field: "Comparison rule",
    text: "Leave missing readings out of the November comparison.",
    scope: "Only the comparison rule changes. Source readings stay intact.",
  },
  onboarding: {
    field: "Onboarding note",
    text: "Review the setup guide before the first handoff.",
    scope: "Only the onboarding draft changes. The shared guide stays intact.",
  },
};
type NoteId = keyof typeof notes;
type Edit = { saved?: DirectionDraft; draft?: DirectionDraft };

function WorkNote({
  note,
  edit,
  onChange,
}: {
  note: NoteId;
  edit: Edit;
  onChange: (next: Edit) => void;
}) {
  const { field, scope, text } = notes[note];
  const observed = edit.saved ?? { objectId: note, revision: "1", value: text };
  const editing = edit.draft !== undefined;
  const target = useRef<HTMLDivElement>(null);
  const wasEditing = useRef(editing);
  useLayoutEffect(() => {
    if (editing === wasEditing.current) return;
    wasEditing.current = editing;
    target.current?.querySelector<HTMLElement>(editing ? "input, textarea" : "button")?.focus();
  }, [editing]);

  return (
    <div ref={target}>
      {edit.draft && (
        <WorkDirection
          title={`Edit ${field.toLowerCase()}`}
          label={field}
          observed={observed}
          draft={edit.draft}
          scope={scope}
          onChange={(draft) => onChange({ ...edit, draft })}
          onDiscard={() => onChange({ saved: edit.saved })}
          onSave={(next) => {
            onChange({ saved: { ...next, revision: String(Number(observed.revision) + 1) } });
          }}
        />
      )}
      <div hidden={editing}>
        <Stack gap={8}>
          <Text variant="meta">{field}</Text>
          <CausalShutter triggerKey={observed.revision}>
            <Text>{observed.value}</Text>
          </CausalShutter>
          <div>
            <Button
              size="compact"
              emphasis="soft"
              onClick={() => onChange({ ...edit, draft: observed })}
            >
              Edit {field.toLowerCase()}
            </Button>
          </div>
          {!editing && edit.saved && <Status>Draft saved in this preview.</Status>}
        </Stack>
      </div>
    </div>
  );
}

export function useWorkNotes() {
  const [edits, setEdits] = useState<Partial<Record<NoteId, Edit>>>({});
  return {
    valueFor: (id: NoteId) => edits[id]?.saved?.value ?? notes[id].text,
    renderNote: (id: NoteId) => (
      <WorkNote
        key={id}
        note={id}
        edit={edits[id] ?? {}}
        onChange={(next) => setEdits((current) => ({ ...current, [id]: next }))}
      />
    ),
  };
}

function noteFor(agent: AgentSummary) {
  return agent.id === "kai" ? "release" : "records";
}

function RuntimePreview({ agent, value }: { agent: AgentSummary; value?: string }) {
  if (agent.id === "sol") {
    return (
      <section aria-label="Sol workspace preview">
        <Text variant="meta">November records</Text>
        <Text>Two readings are missing.</Text>
        {value && <Text>{value}</Text>}
      </section>
    );
  }
  return (
    <section className="yg-runtime-sample" aria-label={`${agent.name} workspace preview`}>
      <Text variant="meta">Release notebook</Text>
      <div className="yg-runtime-sample-item">
        <Text>Changelog</Text>
        <Text variant="meta">Draft</Text>
      </div>
      <div className="yg-runtime-sample-item">
        <Text>Release checklist</Text>
        <Text variant="meta">2 open</Text>
      </div>
      {value && <Text>{value}</Text>}
    </section>
  );
}

export function AgentWorkspaceExample({ id }: { id: string }) {
  const [currentId, setCurrentId] = useState<string>();
  const [selected, setSelected] = useState(false);
  const { renderNote, valueFor } = useWorkNotes();
  const [runtime, setRuntime] = useState<Record<string, RuntimeState>>({
    kai: "waiting",
    sol: "working",
  });
  const [watching, setWatching] = useState<Record<string, boolean>>({});
  const agents = [kai, sol];

  function setRuntimeFor(agent: string, state: RuntimeState) {
    setRuntime((previous) => ({ ...previous, [agent]: state }));
    setWatching((previous) => ({ ...previous, [agent]: false }));
  }

  function renderComputer(agent: AgentSummary) {
    const state = runtime[agent.id] ?? "available";
    const isWatching = watching[agent.id];
    return (
      <RuntimePanel
        state={state}
        title={`${agent.name}’s computer`}
        detail={
          state === "offline"
            ? "The preview is temporarily unavailable."
            : isWatching
              ? "Showing the saved draft in this preview."
              : "Watch the screen to inspect the saved draft."
        }
        preview={
          <RuntimePreview agent={agent} value={isWatching ? valueFor(noteFor(agent)) : undefined} />
        }
        onWatch={
          isWatching
            ? undefined
            : () => setWatching((previous) => ({ ...previous, [agent.id]: true }))
        }
        onRequestControl={() => setRuntimeFor(agent.id, "controlled")}
        onReturnControl={() =>
          setRuntimeFor(agent.id, agent.state === "waiting" ? "waiting" : "working")
        }
        onReconnect={() => setRuntimeFor(agent.id, "available")}
      />
    );
  }

  const leadAgent = agents[0];
  if (id === "agent-row" && leadAgent) {
    return (
      <Stack gap={12}>
        <AgentRow agent={leadAgent} current={selected} onSelect={() => setSelected(true)} />
        {selected && <Status>Kai selected</Status>}
      </Stack>
    );
  }

  if (id === "runtime-panel" && leadAgent) {
    return (
      <Stack gap={12}>
        {renderComputer(leadAgent)}
        {runtime.kai !== "offline" && (
          <Button emphasis="quiet" onClick={() => setRuntimeFor("kai", "offline")}>
            Simulate connection loss
          </Button>
        )}
      </Stack>
    );
  }

  return (
    <AgentWorkspace
      agents={agents}
      currentId={currentId}
      onSelectAgent={setCurrentId}
      onShowOverview={() => setCurrentId(undefined)}
      overview={
        <Stack gap={16}>
          <AgentMesh
            variant="pulse"
            label="Release review"
            nodes={agents.map(({ id, name, role, art, state, preview }) => ({
              id,
              name,
              role,
              agent: art,
              state,
              focusTitle: preview,
            }))}
            edges={[
              {
                id: handoff.id,
                from: sol.id,
                to: kai.id,
                kind: "peer_review",
                label: "Missing November readings",
                active: handoff.state === "running",
              },
            ]}
            onOpenNode={setCurrentId}
          />
          <Stack gap={4} role="log" aria-label="Recent work">
            {observations.map(({ agent, event }) => (
              <WorkEvent
                key={event.id}
                variant="log"
                actor={{
                  name: agent.name,
                  avatar: <AgentAvatar agent={agent.art} label="" size={20} animated={false} />,
                }}
                event={event}
                onOpen={() => setCurrentId(agent.id)}
              />
            ))}
          </Stack>
        </Stack>
      }
      renderRuntime={renderComputer}
      renderWork={(agent) => (
        <Stack gap={12}>
          <WorkEvent
            event={{
              ...(agent.id === kai.id ? releaseReview : handoff),
              detail:
                agent.id === "kai"
                  ? "Release notebook · Two checklist entries are open, including Sol’s November comparison. The draft has not been published."
                  : "November records · Two readings are missing. The comparison is incomplete.",
            }}
          />
          {renderNote(noteFor(agent))}
        </Stack>
      )}
    />
  );
}

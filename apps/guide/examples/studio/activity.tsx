import * as Y from "@openboa/yogurt";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { companyFrame, playbackTicks, seatOrder } from "./company";

type Frame = ReturnType<typeof companyFrame>;

function usePlayback(playing: boolean) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setTick((previous) => (previous + 1) % playbackTicks);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [playing]);
  return companyFrame(tick);
}

function isPointerHovering(el: HTMLElement): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: hover)").matches &&
    el.matches(":hover")
  );
}

function CompanyLog({
  frame,
  assignments,
  controls,
}: {
  frame: Frame;
  assignments: ReactNode;
  controls: ReactNode;
}) {
  const [record, setRecord] = useState<Frame["events"][number]>();
  const [reading, setReading] = useState<Frame["events"]>();
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (record) return;
    const frameId = requestAnimationFrame(() => {
      const log = logRef.current;
      if (!log || (!isPointerHovering(log) && !log.matches(":focus-within"))) {
        setReading(undefined);
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, [record]);

  return (
    <section className="studio-company-log" aria-label="Company log">
      <Y.Inline justify="between" gap={8} align="center" className="studio-playback">
        <Y.Heading level={4}>Company log</Y.Heading>
        {controls}
      </Y.Inline>
      <div
        ref={logRef}
        role="log"
        aria-live="off"
        aria-label="Work log"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setReading((current) => current ?? frame.events);
        }}
        onPointerLeave={(event) => {
          if (!record && !event.currentTarget.matches(":focus-within")) setReading(undefined);
        }}
        onFocus={() => setReading((current) => current ?? frame.events)}
        onBlur={(event) => {
          if (
            !record &&
            !event.currentTarget.contains(event.relatedTarget) &&
            !isPointerHovering(event.currentTarget)
          ) {
            setReading(undefined);
          }
        }}
      >
        {assignments}
        {(reading ?? frame.events).map((entry, position) => {
          const { id, actor, title, time } = entry;
          return (
            <Y.WorkEvent
              key={position === 0 ? "latest" : id}
              variant="log"
              actor={{
                name: actor.name,
                avatar: (
                  <Y.AgentAvatar
                    seed={actor.id}
                    state={actor.state}
                    size={20}
                    animated={false}
                    label=""
                  />
                ),
              }}
              event={{ id, title, time, kind: "task" }}
              actions={
                <Y.Text className="studio-department" variant="help">
                  {actor.team}
                </Y.Text>
              }
              onOpen={() => {
                setReading(reading ?? frame.events);
                setRecord(entry);
              }}
            />
          );
        })}
      </div>
      {record && (
        <Y.Dialog
          open
          title={record.title}
          onOpenChange={(open) => {
            if (!open) setRecord(undefined);
          }}
        >
          <Y.Stack gap={12}>
            <Y.Inline gap={8} align="center">
              <Y.AgentAvatar seed={record.actor.id} size={36} label="" />
              <Y.Text>
                {record.actor.name} · {record.actor.role}
              </Y.Text>
            </Y.Inline>
            <Y.Text>{record.actor.summary}</Y.Text>
            <Y.Text variant="help">
              {record.actor.team} · {record.time} · Sample replay
            </Y.Text>
          </Y.Stack>
        </Y.Dialog>
      )}
    </section>
  );
}

// The inspector reads one frame. Replaying the rest of the company never
// changes the evidence under an open selection.
function MemberWork({
  snapshot,
  close,
}: {
  snapshot: { frame: Frame; person: Frame["colleagues"][number] };
  close: () => void;
}) {
  const { frame, person } = snapshot;
  const related = frame.observations.filter(
    (entry) => entry.actor.id === person.id || entry.to === person.name,
  );
  return (
    <Y.Dialog
      open
      title={`${person.name}’s work`}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Y.Stack gap={16}>
        <Y.Inline align="center" gap={12}>
          <Y.AgentAvatar
            seed={person.id}
            prop={person.prop}
            size={54}
            state={person.state}
            label=""
          />
          <Y.Stack gap={4}>
            <Y.Text variant="label">
              {person.role} · {person.team}
            </Y.Text>
            <Y.Text>{person.summary}</Y.Text>
          </Y.Stack>
        </Y.Inline>
        {related.length > 0 && (
          <Y.Stack gap={8} role="log" aria-label="Related observations">
            {related.map((entry) => (
              <Y.WorkEvent
                key={entry.id}
                variant="log"
                actor={{
                  name: entry.actor.name,
                  avatar: (
                    <Y.AgentAvatar seed={entry.actor.id} size={20} animated={false} label="" />
                  ),
                }}
                event={{ id: entry.id, kind: "task", title: entry.title, time: entry.time }}
              />
            ))}
          </Y.Stack>
        )}
        <Y.Text variant="meta">Sample replay · {frame.events[0]?.time}</Y.Text>
      </Y.Stack>
    </Y.Dialog>
  );
}

export interface ActivitySelection {
  value: string | null;
  onChange: (id: string | null) => void;
}

export function CompanyActivity({
  visible,
  selection,
  brief,
  transfers,
  openWork,
  assignments,
}: {
  visible: boolean;
  selection: ActivitySelection;
  assignments: ReactNode;
  brief: (playing: boolean) => Y.AgentPulseNode[];
  transfers: Y.AgentMeshEdge[];
  openWork: (id: string) => void;
}) {
  const { value: focus, onChange: setFocus } = selection;
  const [playing, setPlaying] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : true,
  );
  const [snapshot, setSnapshot] = useState<{ frame: Frame; person: Frame["colleagues"][number] }>();
  const frame = usePlayback(playing && visible);
  if (!visible) return null;
  const nodes: Y.AgentPulseNode[] = frame.colleagues.map(
    ({ id, name, state, role, summary, prop }) => ({
      id,
      name,
      state,
      role,
      statusLabel: summary,
      avatar: (
        <Y.AgentAvatar
          seed={id}
          prop={prop}
          size={36}
          state={state}
          animated={playing && state === "working"}
          label=""
        />
      ),
    }),
  );
  nodes.push(...brief(playing));
  nodes.sort(
    (a, b) => (seatOrder.get(a.id) ?? nodes.length) - (seatOrder.get(b.id) ?? nodes.length),
  );
  const edges = [...transfers, ...frame.links];
  const active = nodes.filter((node) => node.state === "working").length;
  const selected = nodes.find((node) => node.id === focus);
  const colleague = frame.colleagues.find((person) => person.id === focus);
  return (
    <>
      <div className="studio-company" data-playing={playing}>
        <Y.Inline justify="between" align="center" gap={8}>
          <Y.Heading level={3}>{nodes.length} agents</Y.Heading>
          <Y.Inline gap={12} align="center">
            <Y.Text variant="help">{active} working</Y.Text>
            <Y.Text variant="help">{edges.filter((edge) => edge.active).length} transfers</Y.Text>
          </Y.Inline>
        </Y.Inline>
        <Y.AgentMesh
          label="Company activity"
          variant="pulse"
          nodes={nodes}
          edges={edges}
          selectedId={focus}
          onSelectNode={setFocus}
          renderPeek={() =>
            selected &&
            selected.id !== "kai" && (
              <Y.Button
                emphasis="quiet"
                size="compact"
                onClick={() =>
                  colleague ? setSnapshot({ frame, person: colleague }) : openWork(selected.id)
                }
              >
                View {selected.name}’s work
              </Y.Button>
            )
          }
        />
      </div>
      {snapshot && <MemberWork snapshot={snapshot} close={() => setSnapshot(undefined)} />}
      <CompanyLog
        frame={frame}
        assignments={assignments}
        controls={
          <Y.Inline align="center" gap={12}>
            <Y.Inline align="center" gap={6}>
              <Y.Text variant="help">Sample replay</Y.Text>
              <Y.Button
                emphasis="soft"
                size="compact"
                onClick={() => setPlaying((value) => !value)}
              >
                {playing ? "Pause" : "Play"}
              </Y.Button>
            </Y.Inline>
            <Y.Combobox
              label="Find agent"
              hiddenLabel
              placeholder="Find agent"
              size="compact"
              options={nodes.map((node) => ({ id: node.id, label: node.name }))}
              value={focus ?? ""}
              onValueChange={(value) => setFocus(value || null)}
            />
          </Y.Inline>
        }
      />
    </>
  );
}

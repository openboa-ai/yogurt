import * as Y from "@openboa/yogurt";
import { useLayoutEffect, useRef, useState } from "react";
import { DecisionReview } from "../../../../packages/recipes/decision-review/web";
import { DayScale } from "./day-scale";
import { type AgentRecord, brief, options, type ReviewState, studioAgents } from "./fixtures";
import type { GateState } from "./work";

const sample = { source: "Sample workspace", asOf: "2026-11-21", timeLabel: "Nov 21" };
function face(
  name: string,
  size = 24,
  agents: readonly AgentRecord[] = studioAgents,
  animated = false,
) {
  const person = agents.find((item) => item.name === name);
  return (
    person && (
      <Y.AgentAvatar
        agent={person.art}
        color={person.color}
        size={size}
        animated={animated}
        label=""
      />
    )
  );
}

function briefTasks(gate: GateState, review: ReviewState) {
  const approved = gate === "approved";
  const status = {
    pending: [
      "Needs you",
      "Three readings are verified. Decide whether the brief can proceed without REG-04.",
    ],
    held: ["Waiting", "The brief is on hold pending the station timestamp."],
    approved: ["Done", "Approved for handoff with three verified readings. REG-04 stays out."],
  } as const;
  return [
    {
      id: "sources",
      title: "Review the missing source",
      agent: "Sol",
      state: review === "running" ? "Working" : "Waiting",
      source: "Observation log · REG-04",
      note: `Review ${review}. The station supplied no collection time for REG-04.`,
    },
    {
      id: "brief",
      title: "Prepare the research brief",
      agent: "Kai",
      state: status[gate][0],
      source: `Morning brief · revision ${brief.revision}`,
      note: status[gate][1],
    },
    {
      id: "release",
      title: "Prepare the release notes for handoff",
      agent: "Noa",
      source: "Weekly release notes",
      state: approved ? "Done" : "Waiting",
      note: approved
        ? "Draft ready for handoff. Nothing has been sent."
        : "The release notes depend on approval of the morning brief.",
    },
  ];
}
interface QueueItem {
  id: string;
  title: string;
  agent: string;
  source: string;
  state: string;
  note: string;
}
export function Tasks({
  agents,
  gateState,
  review,
  onOpenWork,
  contributors,
}: {
  agents: readonly AgentRecord[];
  gateState: GateState;
  review: ReviewState;
  onOpenWork: (id: string) => void;
  contributors: React.ReactNode;
}) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const tasks = [...briefTasks(gateState, review), ...queue];
  const [selected, setSelected] = useState("brief");
  const [filter, setFilter] = useState("All");
  const [create, setCreate] = useState(false);
  const matches = tasks.filter((item) => filter === "All" || filter === item.state);
  const task = matches.find((item) => item.id === selected) ?? matches[0];
  const queued = task?.source === "Sample queue";
  const owner = queued ? undefined : agents.find((person) => person.name === task?.agent);
  const assigneeNames = [...new Set(agents.map((person) => person.name))];
  return (
    <Y.Stack gap={16}>
      <Y.Inline className="studio-split">
        <Y.SegmentedControl
          label="Task status"
          options={["All", "Needs you", "Working", "Waiting", "Done"].map((id) => ({
            id,
            label: id,
          }))}
          value={filter}
          onValueChange={setFilter}
        />
        <Y.Button size="compact" emphasis="soft" onClick={() => setCreate(true)}>
          <Y.Icon name="plus" size={14} />
          New task
        </Y.Button>
      </Y.Inline>
      <div className="studio-split-pane">
        <Y.Stack gap={8}>
          <Y.Inline className="studio-split">
            <Y.Text variant="help">Sample workspace · {brief.date}</Y.Text>
            <Y.CausalShutter triggerKey={`${matches.length}/${tasks.length}`}>
              <Y.Text mono variant="meta">
                {matches.length} of {tasks.length}
              </Y.Text>
            </Y.CausalShutter>
          </Y.Inline>
          <Y.List label="Tasks">
            {matches.map((item) => (
              <Y.ListRow
                key={item.id}
                title={item.title}
                description={`${item.agent} · ${item.source}`}
                leading={face(item.agent, 28, agents)}
                current={item.id === task?.id}
                inlineMeta={
                  <Y.Text variant="help" mono>
                    {item.state}
                  </Y.Text>
                }
                onActivate={() => setSelected(item.id)}
              />
            ))}
            {!matches.length && (
              <li>
                <Y.Text variant="help">No matching tasks.</Y.Text>
              </li>
            )}
          </Y.List>
        </Y.Stack>
        {task && (
          <Y.Stack gap={16} className="studio-panel">
            <Y.CausalShutter triggerKey={`${task.agent} ${task.source}`}>
              <Y.Inline className="studio-split">
                <Y.Inline gap={6}>
                  {face(task.agent, 24, agents, true)}
                  <Y.Text variant="label">{task.agent}</Y.Text>
                </Y.Inline>
                <Y.Text variant="meta" mono>
                  {task.source}
                </Y.Text>
              </Y.Inline>
            </Y.CausalShutter>
            <Y.CausalShutter triggerKey={task.id}>
              <Y.Stack gap={8}>
                <Y.Heading className="studio-heading" level={3}>
                  {task.title}
                </Y.Heading>
                <Y.Text>{task.note}</Y.Text>
              </Y.Stack>
            </Y.CausalShutter>
            {queued && <Y.Text variant="help">Completion changes this task only.</Y.Text>}
            <Y.Inline className="studio-split">
              {owner && (
                <Y.Button size="compact" emphasis="quiet" onClick={() => onOpenWork(owner.id)}>
                  View {owner.name}’s work <Y.Icon name="arrow" size={14} />
                </Y.Button>
              )}
              {queued &&
                (task.state === "Done" ? (
                  <Y.Status>Review recorded</Y.Status>
                ) : (
                  <Y.Button
                    size="compact"
                    onClick={() => {
                      setQueue((current) =>
                        current.map((item) =>
                          item.id === task.id ? { ...item, state: "Done" } : item,
                        ),
                      );
                      setFilter("All");
                      setSelected(task.id);
                    }}
                  >
                    Mark complete
                  </Y.Button>
                ))}
            </Y.Inline>
          </Y.Stack>
        )}
        {task && !queued && contributors}
      </div>
      <Y.Dialog title="New task" open={create} onOpenChange={setCreate}>
        {create && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const title = String(form.get("title") ?? "").trim();
              if (!title) return;
              const id = crypto.randomUUID();
              setQueue((current) => [
                ...current,
                {
                  id,
                  title,
                  agent: String(form.get("agent") || "Kai"),
                  source: "Sample queue",
                  state: "Waiting",
                  note: "Queued in the sample workspace.",
                },
              ]);
              setSelected(id);
              setFilter("All");
              setCreate(false);
            }}
          >
            <Y.Stack gap={12}>
              <Y.TextField label="Task" name="title" required />
              <Y.Select
                label="Assign to"
                name="agent"
                options={options(...assigneeNames)}
                defaultValue="Kai"
              />
              <Y.Button type="submit">Create task</Y.Button>
            </Y.Stack>
          </form>
        )}
      </Y.Dialog>
    </Y.Stack>
  );
}

const nodeTypes = [
  "Schedule",
  "Prompt",
  "Asset",
  "Model",
  "Agent",
  "Image",
  "Video",
  "Condition",
  "Approval",
  "Output",
];
type Node = { id: string; type: string; label: string; instructions: string };
const defaultNodes = [
  {
    id: "schedule",
    type: "Schedule",
    label: "Weekdays at 09:00",
    instructions: "Review the morning observations.",
  },
  {
    id: "agent",
    type: "Agent",
    label: "Prepare the morning brief",
    instructions: "Summarize verified readings and list any gaps in the register.",
  },
  {
    id: "approval",
    type: "Approval",
    label: "Approve the brief",
    instructions: "Check the source dates before releasing the draft.",
  },
];

export function Workflows() {
  const [flows, setFlows] = useState([
    { id: "morning", name: "Morning brief", nodes: defaultNodes, revision: 1 },
  ]);
  const [current, setCurrent] = useState("morning");
  const [selected, setSelected] = useState("agent");
  const [run, setRun] = useState<"idle" | "review" | "done" | "held">("idle");
  const flow = flows.find((item) => item.id === current) ?? flows[0];
  if (!flow) return null;
  const activeFlow = flow;
  const flowLabel = activeFlow.name.trim() || "Untitled workflow";
  const step = activeFlow.nodes.find((item) => item.id === selected);
  const stepIndex = activeFlow.nodes.findIndex((item) => item.id === selected);
  function moveStep(delta: -1 | 1) {
    const nodes = [...activeFlow.nodes];
    const target = stepIndex + delta;
    const sourceNode = nodes[stepIndex];
    const targetNode = nodes[target];
    if (stepIndex < 0 || !sourceNode || !targetNode) return;
    nodes[stepIndex] = targetNode;
    nodes[target] = sourceNode;
    updateNodes(nodes);
  }
  function updateNodes(nodes: Node[]) {
    setFlows((previous) =>
      previous.map((item) =>
        item.id === current ? { ...item, nodes, revision: item.revision + 1 } : item,
      ),
    );
    setRun("idle");
  }
  function newFlow() {
    const id = crypto.randomUUID();
    setFlows((previous) => [
      ...previous,
      { id, name: `Untitled workflow ${previous.length + 1}`, nodes: [], revision: 1 },
    ]);
    setCurrent(id);
    setSelected("");
    setRun("idle");
  }
  function add(type: string) {
    const id = crypto.randomUUID();
    updateNodes([...activeFlow.nodes, { id, type, label: type, instructions: "" }]);
    setSelected(id);
  }
  return (
    <Y.Stack gap={16}>
      <Y.Inline className="studio-split">
        <Y.Select
          label="Workflow"
          options={flows.map((item) => ({ id: item.id, label: item.name }))}
          value={current}
          onValueChange={(next) => {
            setCurrent(next);
            setSelected(flows.find((item) => item.id === next)?.nodes[0]?.id ?? "");
            setRun("idle");
          }}
        />
        <Y.ButtonGroup label="Workflow actions">
          <Y.Button emphasis="soft" onClick={newFlow}>
            New workflow
          </Y.Button>
          <Y.Button
            disabled={!flow.nodes.length || run === "review"}
            onClick={() =>
              setRun(flow.nodes.some((node) => node.type === "Approval") ? "review" : "done")
            }
          >
            Run sample
          </Y.Button>
        </Y.ButtonGroup>
      </Y.Inline>
      <div className="studio-split-pane">
        <Y.Stack gap={12}>
          <Y.Inline className="studio-split">
            <Y.Heading level={3}>Workflow steps</Y.Heading>
            <Y.Text variant="help">Sample only · No delivery</Y.Text>
          </Y.Inline>
          <Y.CausalShutter mode="dither" triggerKey={flow.id}>
            {flow.nodes.length > 0 ? (
              <ol className="studio-workflow-steps" aria-label="Workflow steps">
                {flow.nodes.map((node, index) => (
                  <Y.ListRow
                    key={node.id}
                    className="studio-workflow-step"
                    title={node.label || "Untitled step"}
                    description={node.instructions || node.type}
                    trailing={
                      node.id === "agent" ? (
                        <span className="studio-operation-owner">
                          {face("Kai")}
                          <Y.Text variant="help">Kai</Y.Text>
                        </span>
                      ) : (
                        <Y.Text mono variant="meta">
                          {node.type}
                        </Y.Text>
                      )
                    }
                    current={node.id === selected}
                    leading={
                      <span className="studio-step-number" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    }
                    onActivate={() => setSelected(node.id)}
                  />
                ))}
              </ol>
            ) : (
              <Y.Text>Start with a trigger or add a step.</Y.Text>
            )}
          </Y.CausalShutter>
          <Y.Inline>
            <Y.ActionMenu
              label="Add step"
              triggerSize="compact"
              items={options(...nodeTypes)}
              onSelect={add}
            />
          </Y.Inline>
        </Y.Stack>
        <Y.Stack gap={16} className="studio-panel">
          <Y.CausalShutter triggerKey={[step?.type, stepIndex, flow.nodes.length].join(" ")}>
            <Y.Inline className="studio-split">
              <Y.Heading level={3} className="studio-heading">
                {step?.type ?? "Workflow details"}
              </Y.Heading>
              {step && (
                <Y.Text variant="meta" mono>
                  Step {stepIndex + 1} / {flow.nodes.length}
                </Y.Text>
              )}
            </Y.Inline>
          </Y.CausalShutter>
          <Y.Stack gap={12}>
            <Y.TextField
              label="Workflow name"
              value={flow.name}
              onChange={(event) => {
                setRun("idle");
                setFlows((previous) =>
                  previous.map((item) =>
                    item.id === current
                      ? { ...item, name: event.target.value, revision: item.revision + 1 }
                      : item,
                  ),
                );
              }}
            />
            <Y.CausalShutter triggerKey={step?.id ?? ""}>
              {step && (
                <Y.Stack gap={12}>
                  <Y.TextField
                    label="Step label"
                    value={step.label}
                    onChange={(event) =>
                      updateNodes(
                        flow.nodes.map((node) =>
                          node.id === step.id ? { ...node, label: event.target.value } : node,
                        ),
                      )
                    }
                  />
                  <Y.Textarea
                    label="Instructions"
                    value={step.instructions}
                    onChange={(event) =>
                      updateNodes(
                        flow.nodes.map((node) =>
                          node.id === step.id
                            ? { ...node, instructions: event.target.value }
                            : node,
                        ),
                      )
                    }
                  />
                  <Y.ButtonGroup label="Step actions">
                    <Y.Button
                      emphasis="quiet"
                      disabled={stepIndex <= 0}
                      onClick={() => moveStep(-1)}
                    >
                      Move up
                    </Y.Button>
                    <Y.Button
                      emphasis="quiet"
                      disabled={stepIndex >= flow.nodes.length - 1}
                      onClick={() => moveStep(1)}
                    >
                      Move down
                    </Y.Button>
                    <Y.Button
                      emphasis="quiet"
                      tone="danger"
                      onClick={() => {
                        updateNodes(flow.nodes.filter((node) => node.id !== step.id));
                        setSelected("");
                      }}
                    >
                      Remove step
                    </Y.Button>
                  </Y.ButtonGroup>
                </Y.Stack>
              )}
            </Y.CausalShutter>
          </Y.Stack>
        </Y.Stack>
      </div>
      <Y.CausalShutter mode="dither" triggerKey={run}>
        {run === "review" && (
          <DecisionReview
            title={`Approval required · ${flowLabel}`}
            facts={[
              {
                id: "sequence",
                label: "Steps",
                value: flow.nodes.map((node) => node.label || "Untitled step").join(" → "),
              },
              {
                id: "delivery",
                label: "Effect",
                value: "Sample preview only · No routine will run or publish.",
              },
            ]}
            observation={{ source: "Sample workflow", asOf: brief.date, timeLabel: "Sample" }}
            decision={{
              id: `workflow-${flow.id}`,
              revision: String(activeFlow.revision),
              title: "Approve the sample run?",
              consequence: "Approval records this preview only. No routine will run or publish.",
              confirmLabel: "Approve sample",
              available: true,
              reversibility: "reversible",
            }}
            onHold={() => setRun("held")}
            onConfirm={() => setRun("done")}
          />
        )}
        {run === "done" && (
          <Y.Notice title="Sample run complete" tone="success">
            {flowLabel} · {flow.nodes.length} steps. Nothing was sent.
          </Y.Notice>
        )}
        {run === "held" && <Y.Status>Run held.</Y.Status>}
      </Y.CausalShutter>
    </Y.Stack>
  );
}

interface Routine {
  id: string;
  title: string;
  agent: string;
  date: string;
  time: string;
  enabled: boolean;
}

const morning: Routine = {
  id: "morning-routine",
  title: "Morning source review",
  date: brief.date,
  time: "09:00",
  agent: "Sol",
  enabled: true,
};

const scheduleDate = new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" });

function RoutineForm({
  agents,
  date,
  event,
  save,
  discard,
}: {
  agents: readonly AgentRecord[];
  date: string;
  event?: Routine;
  save: (item: Routine) => void;
  discard: () => void;
}) {
  const [title, setTitle] = useState(event?.title ?? "");
  const [day, setDay] = useState(date);
  const [time, setTime] = useState(event?.time ?? "09:00");
  const [owner, setOwner] = useState(event?.agent ?? "Sol");
  const assigneeNames = [...new Set(agents.map((person) => person.name))];
  const changed =
    !event ||
    event.title !== title.trim() ||
    event.time !== time ||
    event.agent !== owner ||
    event.date !== day;
  const ready = changed && !!title.trim() && !!time && !!day;
  return (
    <form
      aria-label={event ? "Edit routine" : "New routine"}
      onSubmit={(action) => {
        action.preventDefault();
        if (ready)
          save({
            id: event?.id ?? crypto.randomUUID(),
            title: title.trim(),
            date: day,
            time,
            agent: owner,
            enabled: event?.enabled ?? true,
          });
      }}
    >
      <Y.Stack gap={12}>
        <Y.TextField
          label="Routine name"
          value={title}
          onChange={(action) => setTitle(action.target.value)}
          required
        />
        <div className="studio-routine-inputs">
          <Y.TextField
            label="Date"
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            required
            value={day}
            onChange={(action) => setDay(action.target.value)}
          />
          <Y.TextField
            label="Time"
            type="time"
            required
            value={time}
            onChange={(action) => setTime(action.target.value)}
          />
          <Y.Select
            label="Assign to"
            options={options(...assigneeNames)}
            value={owner}
            onValueChange={setOwner}
          />
        </div>
        <Y.Stack gap={4}>
          {event && changed && (
            <Y.Text variant="meta" mono>
              − {event.date} · {event.time} UTC · {event.agent} · {event.title}
            </Y.Text>
          )}
          <Y.Text variant="help">Only this routine changes in the sample. Times are in UTC.</Y.Text>
        </Y.Stack>
        <Y.ButtonGroup label="Routine actions" justify="end">
          <Y.Button size="compact" emphasis="quiet" onClick={discard}>
            Cancel
          </Y.Button>
          <Y.Button size="compact" type="submit" disabled={!ready}>
            {event ? "Save changes" : "Save routine"}
          </Y.Button>
        </Y.ButtonGroup>
      </Y.Stack>
    </form>
  );
}

export function useSchedule() {
  const [date, setDate] = useState(brief.date);
  const [events, setEvents] = useState([morning]);
  const [editing, setEditing] = useState<string>();
  return { date, setDate, events, setEvents, editing, setEditing };
}

export function Schedule({
  agents,
  schedule,
}: {
  agents: readonly AgentRecord[];
  schedule: ReturnType<typeof useSchedule>;
}) {
  const { date, setDate, events, setEvents, editing, setEditing } = schedule;
  const [open, setOpen] = useState(false);
  const pane = useRef<HTMLDivElement>(null);
  const previous = useRef(editing);
  useLayoutEffect(() => {
    if (editing) pane.current?.querySelector<HTMLInputElement>("form input")?.focus();
    else if (previous.current)
      pane.current
        ?.querySelector<HTMLButtonElement>(`[data-routine="${previous.current}"]`)
        ?.focus();
    previous.current = editing;
  }, [editing]);
  const scheduled = events
    .filter((item) => item.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
  const next = scheduled.find((item) => item.enabled);
  const day = scheduleDate.format(new Date(`${date}T00:00:00Z`));
  function save(item: Routine) {
    setEvents((current) =>
      current.some((entry) => entry.id === item.id)
        ? current.map((entry) => (entry.id === item.id ? item : entry))
        : [...current, item],
    );
    setDate(item.date);
    setOpen(false);
    setEditing(undefined);
  }
  return (
    <div className="studio-split-pane" ref={pane}>
      <Y.Stack gap={20}>
        <Y.Inline className="studio-split">
          <Y.CausalShutter triggerKey={date}>
            <Y.Heading level={3} className="studio-heading">
              {day}
            </Y.Heading>
          </Y.CausalShutter>
          <Y.Button
            size="compact"
            emphasis="soft"
            onClick={() => setOpen(true)}
            disabled={!!editing}
          >
            <Y.Icon name="plus" size={14} />
            Add routine
          </Y.Button>
        </Y.Inline>
        <Y.Stack gap={16} className="studio-panel">
          <Y.Text variant="help">Next run on this date · Sample schedule</Y.Text>
          <Y.CausalShutter triggerKey={`${next?.time} ${next?.agent} ${next?.title}`}>
            <Y.Stack gap={8} aria-live="polite" aria-atomic="true">
              <Y.Heading level={3} className="studio-heading">
                {next ? `${next.time} UTC` : "No active routines"}
              </Y.Heading>
              {next && (
                <Y.Inline gap={6}>
                  {face(next.agent, 24, agents, true)}
                  <Y.Text variant="label">{next.agent}</Y.Text>
                  <Y.Text>{next.title}</Y.Text>
                </Y.Inline>
              )}
            </Y.Stack>
          </Y.CausalShutter>
          <DayScale events={scheduled} />
        </Y.Stack>
        {scheduled.length === 0 && <Y.Text variant="help">Nothing scheduled.</Y.Text>}
        {scheduled.map((item) => (
          <Y.CausalShutter key={item.id} triggerKey={Number(editing === item.id)}>
            {editing === item.id ? (
              <RoutineForm
                agents={agents}
                date={date}
                event={item}
                save={save}
                discard={() => setEditing(undefined)}
              />
            ) : (
              <div className="studio-routine-row">
                {face(item.agent, 26, agents)}
                <Y.Switch
                  label={`${item.time} · ${item.title}`}
                  help={item.agent}
                  checked={item.enabled}
                  onCheckedChange={(enabled) =>
                    setEvents((current) =>
                      current.map((entry) =>
                        entry.id === item.id ? { ...entry, enabled } : entry,
                      ),
                    )
                  }
                />
                <Y.IconButton
                  data-routine={item.id}
                  label={`Edit ${item.title}`}
                  icon="edit"
                  size="compact"
                  emphasis="quiet"
                  disabled={!!editing}
                  onClick={() => setEditing(item.id)}
                />
              </div>
            )}
          </Y.CausalShutter>
        ))}
      </Y.Stack>
      <Y.Stack className="studio-panel" gap={12}>
        <Y.Heading level={4}>Calendar</Y.Heading>
        <div inert={!!editing}>
          <Y.Calendar
            key={date.slice(0, 7)}
            label="Schedule date"
            value={date}
            onValueChange={setDate}
          />
        </div>
        {editing && (
          <Y.Text variant="help">Save or cancel this edit before switching dates.</Y.Text>
        )}
      </Y.Stack>
      <Y.Dialog title="Add routine" open={open} onOpenChange={setOpen}>
        {open && (
          <RoutineForm agents={agents} date={date} save={save} discard={() => setOpen(false)} />
        )}
      </Y.Dialog>
    </div>
  );
}

const usageRows = [
  {
    name: "Kai",
    model: "Studio Standard",
    skill: "Brief writing",
    cents: [288, 979],
    tokens: [192000, 652800],
  },
  {
    name: "Sol",
    model: "Studio Fast",
    skill: "Source review",
    cents: [192, 653],
    tokens: [128000, 435200],
  },
] as const;

function sampleUsage(agent: string, weekly: boolean, cost: boolean, breakdown: string) {
  const labels = weekly
    ? ["Nov 15", "Nov 16", "Nov 17", "Nov 18", "Nov 19", "Nov 20", "Nov 21"]
    : ["Oct 23–28", "Oct 29–Nov 3", "Nov 4–9", "Nov 10–14", "Nov 15–21"];
  const shares = weekly ? [12, 13, 10, 18, 12, 15, 20] : [15, 22, 12, 20];
  const weight = shares.reduce((sum, share) => sum + share, 0);
  const records = usageRows
    .filter((row) => agent === "All agents" || row.name === agent)
    .map((row) => ({
      label: breakdown === "Model" ? row.model : breakdown === "Skill" ? row.skill : row.name,
      week: (cost ? row.cents : row.tokens)[0],
      amount: (cost ? row.cents : row.tokens)[weekly ? 0 : 1],
    }));
  const total = records.reduce((sum, row) => sum + row.amount, 0);
  let cumulative = 0;
  const points = labels.map((label, index) => {
    const previous = cumulative;
    cumulative += shares[index] ?? 0;
    // The final interval is the same week shown in the seven-day view.
    const amount = records.reduce((sum, row) => {
      if (index === shares.length) return sum + row.week;
      const base = weekly ? row.week : row.amount - row.week;
      return (
        sum + (Math.round((base * cumulative) / weight) - Math.round((base * previous) / weight))
      );
    }, 0);
    return { id: label, label, amount, value: amount / (cost ? 100 : 1000) };
  });
  return { total, points, rows: breakdown === "Day" ? points : records };
}

export function Usage() {
  const [agent, setAgent] = useState("All agents");
  const [period, setPeriod] = useState("7 days");
  const [metric, setMetric] = useState("Cost");
  const [breakdown, setBreakdown] = useState("Agent");
  const cost = metric === "Cost";
  const { total, points, rows } = sampleUsage(agent, period === "7 days", cost, breakdown);
  const format = (amount: number) =>
    cost ? `$${(amount / 100).toFixed(2)}` : `${amount / 1000}K tokens`;
  const scope = `${agent} · ${period} · ${metric}`;
  return (
    <Y.Stack gap={20}>
      <div className="studio-usage-filters">
        <Y.Select
          label="Agent"
          value={agent}
          options={options("All agents", "Kai", "Sol")}
          onValueChange={setAgent}
        />
        <Y.Select
          label="Period"
          value={period}
          options={options("7 days", "30 days")}
          onValueChange={setPeriod}
        />
        <Y.Select
          label="Metric"
          value={metric}
          options={options("Cost", "Tokens")}
          onValueChange={setMetric}
        />
      </div>
      <div className="studio-split-pane">
        <Y.Stack gap={16}>
          <Y.CausalShutter triggerKey={scope}>
            <Y.Stack gap={4}>
              <Y.Text variant="help">
                {agent} · {period} ending Nov 21
              </Y.Text>
              <Y.Heading level={3} className="studio-heading">
                {format(total)}
              </Y.Heading>
            </Y.Stack>
          </Y.CausalShutter>
          <Y.CausalShutter mode="dither" triggerKey={scope}>
            <Y.Chart
              title={`${metric} over time`}
              series={agent}
              unit={cost ? "USD" : "K tokens"}
              points={points}
              {...sample}
            />
          </Y.CausalShutter>
        </Y.Stack>
        <Y.Stack gap={24} className="studio-panel">
          <Y.Stack gap={8}>
            <Y.Heading level={4}>Breakdown</Y.Heading>
            <Y.SegmentedControl
              label="Group usage by"
              options={[
                ...options("Agent", "Model"),
                { id: "Day", label: period === "7 days" ? "Day" : "Range" },
                ...options("Skill"),
              ]}
              value={breakdown}
              onValueChange={setBreakdown}
            />
            <Y.CausalShutter triggerKey={`${scope} · ${breakdown}`}>
              <Y.List label="Usage breakdown">
                {rows.map(({ label, amount }) => (
                  <Y.ListRow
                    key={label}
                    title={label}
                    leading={face(label, 22)}
                    trailing={
                      <Y.Text mono variant="help">
                        {format(amount)}
                      </Y.Text>
                    }
                  />
                ))}
              </Y.List>
            </Y.CausalShutter>
          </Y.Stack>
          <Y.Stack gap={12}>
            <Y.Inline className="studio-split">
              <Y.Heading level={4}>Workspace resources</Y.Heading>
              <Y.Text variant="help">Nov 21 · Sample</Y.Text>
            </Y.Inline>
            <Y.Progress label="CPU" value={27} presentation="segmented" segments={25} />
            <Y.Progress label="Memory" value={48} presentation="segmented" segments={25} />
          </Y.Stack>
        </Y.Stack>
      </div>
    </Y.Stack>
  );
}

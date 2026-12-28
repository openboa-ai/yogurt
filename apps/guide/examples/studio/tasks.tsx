import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { face } from "./agent-face";
import { type AgentRecord, brief, options, type ReviewState } from "./fixtures";
import type { GateState } from "./work";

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
    <Y.Stack gap={12}>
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
        <Y.Button emphasis="soft" onClick={() => setCreate(true)}>
          <Y.Icon name="plus" size={14} />
          New task
        </Y.Button>
      </Y.Inline>
      <div className="studio-split-pane">
        <Y.Stack>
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
          <Y.Stack gap={12} className="studio-panel">
            <Y.CausalShutter triggerKey={`${task.agent} ${task.source}`}>
              <Y.Inline className="studio-split">
                <Y.Inline>
                  {face(task.agent, 24, agents, true)}
                  <Y.Text variant="label">{task.agent}</Y.Text>
                </Y.Inline>
                <Y.Text variant="meta" mono>
                  {task.source}
                </Y.Text>
              </Y.Inline>
            </Y.CausalShutter>
            <Y.CausalShutter triggerKey={task.id}>
              <Y.Stack>
                <Y.Heading className="studio-heading" level={3}>
                  {task.title}
                </Y.Heading>
                <Y.Text>{task.note}</Y.Text>
              </Y.Stack>
            </Y.CausalShutter>
            {queued && <Y.Text variant="help">Completion changes this task only.</Y.Text>}
            <Y.Inline className="studio-split">
              {owner && (
                <Y.Button emphasis="quiet" onClick={() => onOpenWork(owner.id)}>
                  View {owner.name}’s work <Y.Icon name="arrow" size={14} />
                </Y.Button>
              )}
              {queued &&
                (task.state === "Done" ? (
                  <Y.Status>Review recorded</Y.Status>
                ) : (
                  <Y.Button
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
            <Y.Stack gap={8}>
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

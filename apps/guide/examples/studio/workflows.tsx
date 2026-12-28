import * as Y from "@openboa/yogurt";
import { DecisionReview } from "@openboa/yogurt/recipes/decision-review";
import { useState } from "react";
import { face } from "./agent-face";
import { brief, options } from "./fixtures";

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
    <Y.Stack gap={12}>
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
        <Y.Stack gap={8}>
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
            <Y.ActionMenu label="Add step" items={options(...nodeTypes)} onSelect={add} />
          </Y.Inline>
        </Y.Stack>
        <Y.Stack gap={12} className="studio-panel">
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
          <Y.Stack gap={8}>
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
                <Y.Stack gap={8}>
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

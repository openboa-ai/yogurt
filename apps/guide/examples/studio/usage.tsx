import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { face } from "./agent-face";
import { options } from "./fixtures";

const sample = { source: "Sample workspace", asOf: "2026-11-21", timeLabel: "Nov 21" };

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
    <Y.Stack gap={12}>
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
        <Y.Stack gap={12}>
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
        <Y.Stack gap={12} className="studio-panel">
          <Y.Stack>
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
          <Y.Stack gap={8}>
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

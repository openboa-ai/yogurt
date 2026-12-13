import type * as Y from "@openboa/yogurt";

export const workspaceViews = [
  { id: "overview", label: "Overview", icon: "workflow" },
  { id: "work", label: "Agent work", icon: "person" },
  { id: "tasks", label: "Tasks", icon: "check" },
  { id: "workflows", label: "Workflows", icon: "workflow" },
  { id: "schedule", label: "Schedule", icon: "calendar" },
  { id: "library", label: "Files", icon: "folder" },
  { id: "usage", label: "Usage", icon: "chart" },
  { id: "customers", label: "Customers", icon: "person" },
  { id: "extensions", label: "Extensions", icon: "puzzle" },
  { id: "providers", label: "Model providers", icon: "sliders" },
  { id: "settings", label: "Settings", icon: "sliders" },
  { id: "help", label: "Help", icon: "info" },
] as const;

export type View = (typeof workspaceViews)[number]["id"];
export type ReviewState = "running" | "paused" | "stopped";

export const brief = { id: "brief", runId: "RUN-409", revision: "4", date: "2026-11-24" };
export const confirmed = [
  { id: "REG-01", time: "07:50" },
  { id: "REG-02", time: "07:58" },
  { id: "REG-03", time: "08:04" },
];
export const stationCount = confirmed.length + 1;

/** A decision in this sample confirms only what the reviewer chose for this revision. */
export function recordDecision(state: "held" | "approved") {
  const approved = state === "approved";
  const receipt: Y.ReceiptRecord = {
    id: approved ? "RCPT-409" : "HOLD-409",
    state: "confirmed",
    description: approved
      ? "Approved for handoff without REG-04."
      : "Held the brief until the station confirms the REG-04 timestamp.",
    source: "Sample workspace · Morning brief",
    revision: brief.revision,
    facts: [
      {
        id: "coverage",
        label: "Coverage",
        value: `${confirmed.length} / ${stationCount} verified`,
      },
    ],
  };
  return {
    state,
    title: approved ? "Approved the brief without REG-04" : "REG-04 held pending timestamp",
    receipt,
  };
}

export type BriefDecision = ReturnType<typeof recordDecision>;

export type AgentRecord = {
  id: string;
  name: string;
  role: string;
  run?: { id: string; title: string };
  topic: string;
  time: string;
  summary: string;
  art: Y.AgentVariant;
  color?: Y.AgentColor;
};

export const studioAgents: AgentRecord[] = [
  {
    id: "kai",
    run: { id: brief.runId, title: "Paused the brief for a missing timestamp" },
    name: "Kai",
    role: "Research lead",
    topic: "Morning brief",
    time: "9:41",
    summary: "Three readings matched. REG-04 still lacks a verified collection timestamp.",
    art: "arch-sage",
  },
  {
    id: "sol",
    run: { id: "RUN-408", title: "Flagged the missing REG-04 timestamp for Kai" },
    name: "Sol",
    role: "Evidence review",
    topic: "Observation log",
    time: "Live",
    summary: "Sol flagged REG-04 for Kai because the station entry lacked a source timestamp.",
    art: "pear-ochre",
  },
  {
    id: "noa",
    run: { id: "RUN-405", title: "Drafted the weekly release notes" },
    name: "Noa",
    role: "Release notes",
    topic: "Weekly release notes",
    time: "Tue",
    summary: "Three station readings agree. REG-04 remains unverified.",
    art: "drop-teal",
    color: "teal",
  },
];

export const studioFiles = [
  {
    id: brief.id,
    name: "Morning brief.md",
    kind: "Document",
    owner: "Kai",
    detail: "Three sources agree on the morning reading. The fourth source is still pending.",
    size: "4 KB",
  },
  {
    id: "log",
    name: "Observation log.csv",
    kind: "Spreadsheet",
    owner: "Sol",
    detail: [
      "Station,Date,Time (UTC),Status",
      ...confirmed.map(({ id, time }) => `${id},${brief.date},${time},Verified`),
      `REG-04,${brief.date},,Missing timestamp`,
    ].join("\n"),
    size: "12 KB",
  },
  {
    id: "guide",
    name: "Release checklist.md",
    kind: "Document",
    owner: "Kai",
    detail: "Check the source dates, complete review and prepare the handoff.",
    size: "2 KB",
  },
  {
    id: "script",
    name: "validate-observations.ts",
    kind: "Code",
    owner: "Sol",
    detail:
      'const missing = readings.filter((reading) => !reading.time);\nif (missing.length) throw new Error("Missing timestamp");',
    size: "1 KB",
  },
];

export const options = (...labels: string[]) => labels.map((label) => ({ id: label, label }));

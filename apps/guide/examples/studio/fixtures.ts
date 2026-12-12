import type * as Y from "@openboa/yogurt";

export const workspaceViews = [
  { id: "conversations", label: "Conversations", icon: "chat" },
  { id: "tasks", label: "Tasks", icon: "check", count: "4" },
  { id: "workflows", label: "Workflows", icon: "workflow", count: "2" },
  { id: "schedule", label: "Schedule", icon: "calendar" },
  { id: "library", label: "Files", icon: "folder", count: "18" },
  { id: "usage", label: "Usage", icon: "chart" },
  { id: "customers", label: "Customers", icon: "person" },
  { id: "extensions", label: "Extensions", icon: "puzzle" },
  { id: "providers", label: "Model providers", icon: "sliders" },
  { id: "settings", label: "Settings", icon: "sliders" },
  { id: "help", label: "Help", icon: "info" },
] as const;

export type View = (typeof workspaceViews)[number]["id"];
export type Conversation = {
  id: string;
  name: string;
  role: string;
  topic: string;
  time: string;
  summary: string;
  kind: "agent" | "channel";
  art: "Kai" | "Sol" | Y.AgentVariant;
  color?: Y.AgentColor;
};
export type Entry = { id: string; author: string; text: string };

export const conversations: Conversation[] = [
  {
    id: "kai",
    name: "Kai",
    role: "Research lead",
    topic: "Morning brief",
    time: "9:41",
    summary:
      "I reconciled three of the four readings on my computer and drafted the update. One field sensor entry is still missing a source timestamp, so I paused before publishing.",
    kind: "agent",
    art: "arch-sage",
  },
  {
    id: "sol",
    name: "Sol",
    role: "Evidence review",
    topic: "Observation log",
    time: "Live",
    summary:
      "I reconciled the observation log and flagged one delayed station entry for follow-up.",
    kind: "agent",
    art: "pear-ochre",
  },
  {
    id: "noa",
    name: "Noa",
    role: "Release notes",
    topic: "Weekly release notes",
    time: "Tue",
    summary:
      "Weekly release notes are drafted and ready for handoff whenever the morning brief clears.",
    kind: "agent",
    art: "drop-teal",
    color: "teal",
  },
  {
    id: "release",
    name: "Studio releases",
    role: "Channel",
    topic: "Release handoff",
    time: "Mon",
    summary: "Two checks remain before the release.",
    kind: "channel",
    art: "pear-ochre",
  },
  {
    id: "field-notes",
    name: "Field notes",
    role: "Channel",
    topic: "Sensor register",
    time: "Fri",
    summary: "Friday’s readings are now in the register.",
    kind: "channel",
    art: "arch-sage",
  },
];

export const studioFiles = [
  {
    id: "brief",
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
    detail: "Date, Observations, Reviewed\nNov 19, 20, 18\nNov 20, 22, 22\nNov 21, 24, 21",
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
    detail: "const reviewed = 21;\nconst total = 24;\nreturn reviewed / total;",
    size: "1 KB",
  },
];

export const commands = [
  { id: "agent", label: "New agent" },
  { id: "channel", label: "New channel" },
  { id: "folder", label: "New folder" },
] as const;

export const options = (...labels: string[]) => labels.map((label) => ({ id: label, label }));

import type { LivingCultureState } from "@openboa/yogurt/agent-kit";
export const cultureOptions = [
  { id: "ready", label: "Ready", index: "" },
  { id: "thinking", label: "Thinking", index: "" },
  { id: "working", label: "Working", index: "" },
  { id: "waiting", label: "Waiting", index: "" },
  { id: "blocked", label: "Blocked", index: "" },
  { id: "done", label: "Done", index: "" },
] as const satisfies readonly { id: LivingCultureState; label: string; index: string }[];

export function isCultureState(value: string): value is LivingCultureState {
  return cultureOptions.some(({ id }) => id === value);
}

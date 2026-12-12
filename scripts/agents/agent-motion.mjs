import { readFileSync, writeFileSync } from "node:fs";

const states = JSON.parse(readFileSync("design/assets/agents/presence-motion.json", "utf8"));
const labels = Object.fromEntries(
  Object.entries(states).map(([state, motion]) => [state, motion.label]),
);
const loops = Object.keys(states).filter((state) => states[state].repeat);
writeFileSync(
  "packages/web/src/identity/agent-motion-data.ts",
  "// Generated from design/assets/agents/presence-motion.json.\n" +
    "export const agentPresenceLabels = " +
    JSON.stringify(labels, null, 2) +
    " as const;\n" +
    "export const loopingGazes = " +
    JSON.stringify(loops) +
    " as const;\n",
);

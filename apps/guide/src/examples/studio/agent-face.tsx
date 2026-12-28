import * as Y from "@openboa/yogurt";
import { type AgentRecord, studioAgents } from "./fixtures";

export function face(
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

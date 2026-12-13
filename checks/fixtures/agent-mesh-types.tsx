import { AgentMesh, type AgentMeshProps, type AgentPulseProps } from "@openboa/yogurt";
import type { ComponentProps } from "react";

// Existing hosts derive canvas props, supply their own label and read a required tier.
type Canvas = ComponentProps<typeof AgentMesh>;
export function Team(props: Omit<Canvas, "label">) {
  return <AgentMesh {...props} label="Team" renderPeek={(node) => node.tier.toUpperCase()} />;
}
export const tierName = (node: Canvas["nodes"][number]) => node.tier.toUpperCase();

export function Overview(props: AgentMeshProps | AgentPulseProps) {
  return <AgentMesh {...props} />;
}
export const activity = <AgentMesh variant="pulse" nodes={[{id:"one",name:"One"}]} edges={[]} />;

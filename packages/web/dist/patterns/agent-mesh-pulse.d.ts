import type { AgentPulseProps } from "./agent-mesh-layout.js";
export declare function PulseMesh({ nodes, edges, label, selectedId, onSelect, onOpenNode, renderPeek, className, focusId, connectedSet, onHover, }: AgentPulseProps & {
    focusId: string | null;
    connectedSet: Set<string>;
    onSelect: (id: string | null) => void;
    onHover: (id: string | null) => void;
}): import("react/jsx-runtime").JSX.Element;

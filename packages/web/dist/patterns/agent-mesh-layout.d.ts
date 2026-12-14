import type { ReactNode } from "react";
import type { AgentColor, AgentVariant, GazeState } from "../identity/identity.js";
import type { AgentSignalTone } from "./agent-relay.js";
export type AgentMeshEdgeKind = "authority" | "peer_review" | "delegation" | "blocker" | "escalation";
export interface AgentMeshNode {
    /** Noninteractive identity art, shared with the corresponding roster or log entry. */
    avatar?: ReactNode;
    id: string;
    name: string;
    role?: string;
    agent?: AgentVariant;
    color?: AgentColor;
    state?: GazeState;
    tier: "board" | "executive" | "specialist";
    statusLabel?: string;
    statusTone?: AgentSignalTone;
    focusTitle?: string;
    runtimeLabel?: string;
    modelLabel?: string;
    isBoard?: boolean;
}
export interface AgentMeshEdge {
    id: string;
    from: string;
    to: string;
    kind: AgentMeshEdgeKind;
    active?: boolean;
    label?: string;
    refId?: string;
}
export interface AgentMeshProps {
    nodes: readonly AgentMeshNode[];
    edges: readonly AgentMeshEdge[];
    variant?: "ensemble" | "canvas";
    density?: "compact" | "spacious";
    label?: string;
    selectedId?: string | null;
    onSelectNode?: (nodeId: string | null) => void;
    onOpenNode?: (nodeId: string) => void;
    renderPeek?: (node: AgentMeshNode) => ReactNode;
    className?: string;
}
/** Pulse placement follows identity and activity, without requiring a reporting hierarchy. */
export interface AgentPulseNode extends Omit<AgentMeshNode, "tier"> {
    tier?: AgentMeshNode["tier"];
}
export interface AgentPulseProps extends Omit<AgentMeshProps, "nodes" | "variant" | "renderPeek"> {
    variant: "pulse";
    nodes: readonly AgentPulseNode[];
    renderPeek?: (node: AgentPulseNode) => ReactNode;
}
interface PositionedMeshNode {
    node: AgentMeshNode;
    x: number;
    y: number;
    r: number;
}
export declare function formatMeshNodeAriaLabel(node: AgentMeshNode): string;
export declare function resolveMeshGlyphSize(node: AgentMeshNode, isCompact: boolean): number;
export declare function formatMeshWhisper(node: AgentMeshNode): string | null;
export declare function computeMeshCanvasLayout(nodes: readonly AgentMeshNode[], edges: readonly AgentMeshEdge[], isCompact: boolean): {
    width: 620 | 940;
    height: 344 | 436;
    midY: number;
    focalX: number;
    positioned: PositionedMeshNode[];
    resolvedEdges: (AgentMeshEdge & {
        d: string;
    })[];
};
export {};

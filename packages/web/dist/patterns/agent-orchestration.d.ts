import { type ReactNode } from "react";
import { type AgentColor, type AgentVariant, type GazeState } from "../identity/identity.js";
export type AgentSignalTone = "neutral" | "brand" | "success" | "warning" | "danger";
export interface AgentRelayStep {
    id: string;
    name: string;
    caption?: string;
    agent?: AgentVariant;
    color?: AgentColor;
    state?: GazeState;
    isBoard?: boolean;
    tone?: AgentSignalTone;
    /** Telemetry caption rendered above the incoming filament from the previous step. */
    edgeLabel?: string;
    edgeActive?: boolean;
}
export interface AgentRelayProps {
    steps: readonly AgentRelayStep[];
    size?: "sm" | "md";
    label?: string;
    onSelectStep?: (step: AgentRelayStep) => void;
    className?: string;
}
export declare function AgentRelay({ steps, size, label, onSelectStep, className, }: AgentRelayProps): import("react/jsx-runtime").JSX.Element | null;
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
export declare function AgentMesh(props: AgentMeshProps | AgentPulseProps): React.JSX.Element;
export declare function AgentMesh(props: AgentPulseProps): React.JSX.Element;
export declare function AgentMesh(props: AgentMeshProps): React.JSX.Element;
export type TrajectoryEdgeKind = "child" | "blocks" | "follows_up" | "relates_to";
export interface TrajectoryNode {
    id: string;
    title: string;
    eyebrow?: string;
    statusLabel: string;
    statusTone: AgentSignalTone;
    ownerName?: string;
    ownerAgent?: AgentVariant;
    ownerColor?: AgentColor;
    ownerState?: GazeState;
    unblocksCount?: number;
    active?: boolean;
    col: number;
    row: number;
    x: number;
    y: number;
}
export interface TrajectoryEdge {
    id: string;
    from: string;
    to: string;
    kind: TrajectoryEdgeKind;
    ax: number;
    ay: number;
    bx: number;
    by: number;
}
export interface TrajectoryGraphProps {
    nodes: readonly TrajectoryNode[];
    edges: readonly TrajectoryEdge[];
    width: number;
    height: number;
    nodeWidth?: number;
    nodeHeight?: number;
    selectedId?: string | null;
    lineageSet?: ReadonlySet<string>;
    viewMode?: "graph" | "spine";
    onSelectNode?: (nodeId: string | null) => void;
    onOpenNode?: (nodeId: string) => void;
    label?: string;
    className?: string;
}
export declare function TrajectoryGraph({ nodes, edges, width, height, nodeWidth, nodeHeight, selectedId, lineageSet, viewMode, onSelectNode, onOpenNode, label, className, }: TrajectoryGraphProps): import("react/jsx-runtime").JSX.Element;
export interface CommandBarMode {
    id: string;
    label: string;
    danger?: boolean;
}
export interface CommandBarProps {
    leading?: ReactNode;
    value: string;
    onChange: (next: string) => void;
    onSubmit: () => void;
    placeholder: string;
    inputLabel: string;
    disabled?: boolean;
    canSubmit?: boolean;
    submitLabel?: string;
    modes?: readonly CommandBarMode[];
    activeMode?: string;
    onModeChange?: (modeId: string) => void;
    shortcutLabel?: string;
    onShortcutClick?: () => void;
    receipt?: string | null;
    className?: string;
}
export declare function CommandBar({ leading, value, onChange, onSubmit, placeholder, inputLabel, disabled, canSubmit, submitLabel, modes, activeMode, onModeChange, shortcutLabel, onShortcutClick, receipt, className, }: CommandBarProps): import("react/jsx-runtime").JSX.Element;

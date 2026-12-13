import { type ReactNode } from "react";
import type { AgentColor, AgentVariant, GazeState } from "../identity/identity.js";
import type { AgentSignalTone } from "./agent-relay.js";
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

import type { AgentColor, AgentVariant, GazeState } from "../identity/identity.js";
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

import { type ReactNode } from "react";
export { Trace, type TraceEvent } from "./editorial.js";
export { WorkEvent, type WorkEventRecord } from "./operations.js";
export type ToolStepState = "queued" | "running" | "done" | "failed" | "cancelled" | "flagged" | "unknown";
export interface ToolArtifactRef {
    id: string;
    label: string;
    kind?: string;
}
export interface ToolStepRecord {
    id: string;
    title: string;
    tool?: string;
    state: ToolStepState;
    duration?: string;
    exitCode?: number;
    args?: string;
    stdout?: string;
    stderr?: string;
    detail?: ReactNode;
    artifacts?: readonly ToolArtifactRef[];
    source?: string;
    asOf?: string;
}
export declare function ToolStep({ step, defaultOpen, onOpenArtifact, className, }: {
    step: ToolStepRecord;
    defaultOpen?: boolean;
    onOpenArtifact?: (artifactId: string) => void;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ExecutionTimelineProps {
    label?: string;
    steps: readonly ToolStepRecord[];
    streamState?: "live" | "complete" | "queued" | "halted" | "disconnected" | "unavailable";
    unavailableReason?: string;
    realityTitle?: string;
    realityTone?: "unavailable" | "stale" | "breach";
    onRetryStream?: () => void;
    onOpenArtifact?: (artifactId: string) => void;
    className?: string;
}
export declare function ExecutionTimeline({ label, steps, streamState, unavailableReason, realityTitle, realityTone, onRetryStream, onOpenArtifact, className, }: ExecutionTimelineProps): import("react/jsx-runtime").JSX.Element;

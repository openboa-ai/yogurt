import { type ReactNode } from "react";
import type { LivingCultureForm, LivingCulturePigment, LivingCultureState } from "../identity/living-culture.js";
import { type ReceiptRecord } from "./decisions.js";
export { Trace, type TraceEvent } from "./editorial.js";
export { WorkEvent, type WorkEventRecord } from "./operations.js";
export type ProvenanceStatus = "verified" | "unverified" | "stale" | "unavailable";
export interface ProvenanceBadgeProps {
    source: string;
    asOf?: string;
    timeLabel?: string;
    revision?: string;
    status?: ProvenanceStatus;
    onInspect?: () => void;
    className?: string;
}
export declare function ProvenanceBadge({ source, asOf, timeLabel, revision, status, onInspect, className, }: ProvenanceBadgeProps): import("react/jsx-runtime").JSX.Element;
export interface FleetRunSummary {
    id: string;
    agentId: string;
    form?: LivingCultureForm;
    pigment?: LivingCulturePigment;
    name: string;
    roleLabel: string;
    state: LivingCultureState;
    summary: string;
    elapsed?: string;
    needsAction?: boolean;
}
export interface FleetStripProps {
    label?: string;
    runs: readonly FleetRunSummary[];
    budgetBreached?: boolean;
    budgetSummary?: string;
    selectedRunId?: string;
    onSelectRun?: (runId: string) => void;
    footer?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
}
export declare function FleetStrip({ label, runs, budgetBreached, budgetSummary, selectedRunId, onSelectRun, footer, open, defaultOpen, onOpenChange, className, }: FleetStripProps): import("react/jsx-runtime").JSX.Element;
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
export interface ContextScopeItem {
    id: string;
    label: string;
    kind?: "file" | "branch" | "tool" | "memory" | "policy";
    tokens?: number;
    stale?: boolean;
    removable?: boolean;
}
export interface ContextScopeBarProps {
    label?: string;
    items: readonly ContextScopeItem[];
    maxTokens?: number;
    onInspect?: (id: string) => void;
    onRemove?: (id: string) => void;
    onAdd?: () => void;
    className?: string;
}
export declare function ContextScopeBar({ label, items, maxTokens, onInspect, onRemove, onAdd, className, }: ContextScopeBarProps): import("react/jsx-runtime").JSX.Element;
export interface BudgetGuardbandProps {
    label?: string;
    used: number;
    limit: number;
    max: number;
    unit?: string;
    step?: number;
    detail?: string;
    autoContinue?: boolean;
    onLimitChange?: (nextLimit: number) => void;
    onAutoContinueChange?: (enabled: boolean) => void;
    className?: string;
}
export declare function BudgetGuardband({ label, used, limit, max, unit, step, detail, autoContinue, onLimitChange, onAutoContinueChange, className, }: BudgetGuardbandProps): import("react/jsx-runtime").JSX.Element;
export type RiskTier = "tier-1" | "tier-2" | "tier-3";
export interface ApprovalFolioProps {
    id: string;
    revision: string;
    title: string;
    consequence: string;
    reversibility: "reversible" | "irreversible";
    riskTier?: RiskTier;
    source: string;
    asOf: string;
    confirmLabel?: string;
    rejectLabel?: string;
    stale?: boolean;
    pending?: boolean;
    receipt?: ReceiptRecord | null;
    onApprove: (ref: {
        id: string;
        revision: string;
    }) => Promise<void> | void;
    onReject?: (ref: {
        id: string;
        revision: string;
    }) => void;
    onLookupReceipt?: (receiptId: string) => void;
    children?: ReactNode;
    className?: string;
}
export declare function ApprovalFolio({ id, revision, title, consequence, reversibility, riskTier, source, asOf, confirmLabel, rejectLabel, stale, pending, receipt, onApprove, onReject, onLookupReceipt, children, className, }: ApprovalFolioProps): import("react/jsx-runtime").JSX.Element;

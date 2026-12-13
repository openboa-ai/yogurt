import type { ReactNode } from "react";
import type { LivingCultureForm, LivingCulturePigment, LivingCultureState } from "../identity/living-culture.js";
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

import { type LivingCultureForm, type LivingCulturePigment, type LivingCulturePropInput, type LivingCultureState } from "../identity/living-culture.js";
export interface FreeCultureItem {
    readonly id: string;
    /** Deterministic seed mapped across the 12x8 culture matrix (defaults to id). */
    readonly seed?: string;
    readonly form?: LivingCultureForm;
    readonly pigment?: LivingCulturePigment;
    readonly state: LivingCultureState;
    /** Optional situational/emotional solid mini-object override ("auto" | "none" | prop). */
    readonly prop?: LivingCulturePropInput;
    /** Plain operational role label (e.g. "Verification", "Synthesis", "Ops"). */
    readonly roleLabel: string;
    readonly summary?: string;
}
export interface FreeCultureTrayProps {
    label: string;
    cultures: readonly FreeCultureItem[];
    selectedId?: string;
    onSelect?: (id: string) => void;
    /** Optional normalized gaze (-1..1), e.g. coupled to CalibratedVernier drag. */
    externalGaze?: number | null;
    /** "tray" = continuous borderless recessed matte surface; "stage" = open ground canvas with whisper rings. */
    variant?: "tray" | "stage";
    /** Show quiet 11px operational labels below each culture (default false for maximum breathing room). */
    showLabels?: boolean;
    animated?: boolean;
    avatarSize?: number;
    className?: string;
}
export declare function FreeCultureTray({ label, cultures, selectedId, onSelect, externalGaze, variant, showLabels, animated, avatarSize, className, }: FreeCultureTrayProps): import("react/jsx-runtime").JSX.Element;
export interface QuantizedLedgerRow {
    readonly id: string;
    readonly index?: string;
    readonly title: string;
    /** Formatted right-aligned telemetry metric (e.g. "+0.4%", "14=14", "× 14m"). */
    readonly valueLabel: string;
    /** Normalized 0..1 reading mapped onto the 10-bead monochrome density track, or null/NaN when unavailable. */
    readonly ratio?: number | null;
    readonly status?: "verified" | "breach" | "pending" | "neutral";
    /** Optional concise state word shown beside the mineral status glyph (e.g. "approval", "verified", "halted"). */
    readonly stateLabel?: string;
    readonly detail?: string;
    readonly trace?: readonly string[];
}
export interface QuantizedLedgerProps {
    label: string;
    rows: readonly QuantizedLedgerRow[];
    defaultExpandedIds?: readonly string[];
    className?: string;
}
export declare function QuantizedLedger({ label, rows, defaultExpandedIds, className, }: QuantizedLedgerProps): import("react/jsx-runtime").JSX.Element;
export interface HonestRealityTrayProps {
    title: string;
    reason: string;
    /** Explicit elapsed age or last-known timestamp (e.g. "14m" or "× 14m"). */
    elapsedLabel?: string;
    tone?: "unavailable" | "stale" | "breach";
    retryLabel?: string;
    onRetry?: () => void;
    pending?: boolean;
    disabled?: boolean;
    className?: string;
}
export declare function HonestRealityTray({ title, reason, elapsedLabel, tone, retryLabel, onRetry, pending, disabled, className, }: HonestRealityTrayProps): import("react/jsx-runtime").JSX.Element;

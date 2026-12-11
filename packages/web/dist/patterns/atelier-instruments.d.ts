import { type LivingCultureForm, type LivingCulturePigment, type LivingCultureState } from "../identity/living-culture.js";
export interface FreeCultureItem {
    readonly id: string;
    /** Deterministic seed mapped across the 6x6 culture matrix (defaults to id). */
    readonly seed?: string;
    readonly form?: LivingCultureForm;
    readonly pigment?: LivingCulturePigment;
    readonly state: LivingCultureState;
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
    animated?: boolean;
    avatarSize?: number;
    className?: string;
}
export declare function FreeCultureTray({ label, cultures, selectedId, onSelect, externalGaze, animated, avatarSize, className, }: FreeCultureTrayProps): import("react/jsx-runtime").JSX.Element;
export interface QuantizedLedgerRow {
    readonly id: string;
    readonly index?: string;
    readonly title: string;
    readonly valueLabel: string;
    /** Normalized fill ratio (0..1) mapped onto 10 monochrome quantized beads. */
    readonly ratio: number;
    readonly status?: "verified" | "pending" | "breach" | "neutral";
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
    /** Elapsed age or failure tag, e.g. "× 14m". */
    elapsedLabel?: string;
    tone?: "unavailable" | "stale" | "breach";
    retryLabel?: string;
    onRetry?: () => void;
    pending?: boolean;
    className?: string;
}
export declare function HonestRealityTray({ title, reason, elapsedLabel, tone, retryLabel, onRetry, pending, className, }: HonestRealityTrayProps): import("react/jsx-runtime").JSX.Element;

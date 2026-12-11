import { type ReactNode } from "react";
export type KineticGlyphVariant = "plus" | "minus" | "cross" | "equals" | "asterisk" | "dot" | "one" | "zero";
export interface KineticGlyphProps {
    variant: KineticGlyphVariant;
    /** Optional active/focus-lock state (rotates datum `+` by 90°). */
    active?: boolean;
    /** Square glyph size in pixels (default 14). */
    size?: number;
    tone?: "neutral" | "brand" | "danger" | "warning" | "success";
    label?: string;
    className?: string;
}
export declare function KineticGlyph({ variant, active, size, tone, label, className, }: KineticGlyphProps): import("react/jsx-runtime").JSX.Element;
export interface CausalShutterProps {
    /** "optical" = directional 8-glyph shutter on triggerKey change; "bayer" = 4x4 Matte Mandarin commitment sweep driven by progress (0..1). */
    mode?: "optical" | "bayer";
    /** Increment or change this key to fire a single <= 260ms causal optical shutter sweep. */
    triggerKey?: string | number;
    /** Normalized progress (0..1) for mode="bayer". At 0 the sweep stays completely quiet. */
    progress?: number;
    children?: ReactNode;
    className?: string;
}
export declare function CausalShutter({ mode, triggerKey, progress, children, className, }: CausalShutterProps): import("react/jsx-runtime").JSX.Element;
export interface BinaryGateProps {
    label: string;
    checked: boolean;
    onCheckedChange: (next: boolean) => void;
    disabled?: boolean;
    offLabel?: string;
    onLabel?: string;
    description?: string;
    className?: string;
}
export declare function BinaryGate({ label, checked, onCheckedChange, disabled, offLabel, onLabel, description, className, }: BinaryGateProps): import("react/jsx-runtime").JSX.Element;
export interface CoordinateRailOption {
    readonly id: string;
    readonly label: string;
    readonly index?: string;
    readonly disabled?: boolean;
}
export interface CoordinateRailProps {
    label: string;
    options: readonly CoordinateRailOption[];
    value: string;
    onValueChange: (next: string) => void;
    className?: string;
}
export declare function CoordinateRail({ label, options, value, onValueChange, className, }: CoordinateRailProps): import("react/jsx-runtime").JSX.Element;
export interface CalibratedVernierProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    disabled?: boolean;
    onValueChange: (next: number) => void;
    /** Emits normalized gaze (-1..1) while dragging, and null on release. */
    onGazeChange?: (norm: number | null) => void;
    formatValue?: (value: number) => string;
    className?: string;
}
export declare function CalibratedVernier({ label, value, min, max, step, unit, disabled, onValueChange, onGazeChange, formatValue, className, }: CalibratedVernierProps): import("react/jsx-runtime").JSX.Element;
export interface GuardbandTrayProps {
    label: string;
    value: number;
    limit: number;
    max: number;
    unit?: string;
    slots?: number;
    detail?: string;
    className?: string;
}
export declare function GuardbandTray({ label, value, limit, max, unit, slots, detail, className, }: GuardbandTrayProps): import("react/jsx-runtime").JSX.Element;

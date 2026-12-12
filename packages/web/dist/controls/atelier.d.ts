import { type ReactNode } from "react";
export type KineticGlyphVariant = "plus" | "minus" | "cross" | "asterisk" | "equals" | "dot" | "one" | "zero";
export type KineticGlyphTone = "neutral" | "brand" | "success" | "warning" | "danger";
export interface KineticGlyphProps {
    variant: KineticGlyphVariant;
    /** Optional 90deg datum lock or armed micro-pulse state. */
    active?: boolean;
    size?: number;
    tone?: KineticGlyphTone;
    /** Accessible label. Omit when decorative inside a labeled button or row. */
    label?: string;
    className?: string;
}
export declare function KineticGlyph({ variant, active, size, tone, label, className, }: KineticGlyphProps): import("react/jsx-runtime").JSX.Element;
export type CausalShutterMode = "optical" | "dither" | "bayer";
export interface CausalShutterProps {
    /** "optical" = 14px diagonal 8-glyph curtain (260ms); "dither" = 7px 4x4 Bayer halftone wipe (270ms); "bayer" = 4px progressive Matte Orange fill driven by progress (0..1). */
    mode?: CausalShutterMode;
    /** Increment or change this key to fire a single bounded causal canvas sweep. */
    triggerKey?: string | number;
    /** Normalized progress (0..1) for mode="bayer". At 0 the canvas stays unmounted and quiet. */
    progress?: number;
    /** Synchronize background text nodes with quantized 0/1/8-glyph decode along the wavefront (default true in sweep modes). */
    decodeText?: boolean;
    children?: ReactNode;
    className?: string;
}
export declare function CausalShutter({ mode, triggerKey, progress, decodeText, children, className, }: CausalShutterProps): import("react/jsx-runtime").JSX.Element;
export interface BinaryGateProps {
    id?: string;
    label: string;
    name?: string;
    value?: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    offLabel?: string;
    onLabel?: string;
    description?: string;
    onFocus?: React.FocusEventHandler<HTMLButtonElement>;
    onBlur?: React.FocusEventHandler<HTMLButtonElement>;
    className?: string;
}
export declare function BinaryGate({ id, label, name, value, checked, onCheckedChange, disabled, required, invalid, offLabel, onLabel, description, onFocus, onBlur, className, }: BinaryGateProps): import("react/jsx-runtime").JSX.Element;
export interface CoordinateOption {
    readonly id: string;
    readonly label: string;
    readonly index?: string;
    readonly disabled?: boolean;
}
export interface CoordinateRailProps {
    label: string;
    options: readonly CoordinateOption[];
    value: string;
    onValueChange: (value: string) => void;
    disabled?: boolean;
    /** Stretch across the available container width (default false for compact inline channels). */
    fullWidth?: boolean;
    className?: string;
}
export declare function CoordinateRail({ label, options, value, onValueChange, disabled, fullWidth, className, }: CoordinateRailProps): import("react/jsx-runtime").JSX.Element;
export interface CalibratedVernierProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    /** Optional safe-band reference mark rendered directly on the scale. */
    limit?: number;
    /** Optional quiet status caption on the right side (auto-computed when limit is set). */
    statusText?: string;
    /** Show compact − / + tactile detent steppers beside the readout (default true). */
    showSteppers?: boolean;
    disabled?: boolean;
    onValueChange: (value: number) => void;
    /** Normalized horizontal drag gaze (-1..1), for coupling LivingCultureAvatar eyes. */
    onGazeChange?: (norm: number | null) => void;
    formatValue?: (value: number) => string;
    className?: string;
}
export declare function CalibratedVernier({ label, value, min, max, step, unit, limit, statusText, showSteppers, disabled, onValueChange, onGazeChange, formatValue, className, }: CalibratedVernierProps): import("react/jsx-runtime").JSX.Element;
export interface GuardbandTrayProps {
    label: string;
    value: number;
    limit: number;
    max: number;
    unit?: string;
    slots?: number;
    detail?: string;
    /** Optional interactive steppers inside the recessed strip. */
    step?: number;
    onValueChange?: (next: number) => void;
    className?: string;
}
export declare function GuardbandTray({ label, value, limit, max, unit, slots, detail, step, onValueChange, className, }: GuardbandTrayProps): import("react/jsx-runtime").JSX.Element;

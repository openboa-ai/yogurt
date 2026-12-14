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
    name?: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
    /** Stretch across the available container width (default false for compact inline channels). */
    fullWidth?: boolean;
    className?: string;
}
export declare function CoordinateRail({ label, options, value, onValueChange, disabled, name, "aria-invalid": ariaInvalid, "aria-describedby": ariaDescribedBy, fullWidth, className, }: CoordinateRailProps): import("react/jsx-runtime").JSX.Element;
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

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

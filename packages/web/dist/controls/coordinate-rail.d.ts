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

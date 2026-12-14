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

export type SliderProps = {
    label: string;
    value: number;
    onValueChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    disabled?: boolean;
    invalid?: boolean;
    presentation?: "inline" | "card";
    formatValue?: (value: number) => string;
    end?: number;
    onEndChange?: (value: number) => void;
    detail?: string;
    minThumbGap?: number;
};
export declare function Slider({ label, value, onValueChange, min, max, step, unit, disabled, invalid, presentation, formatValue, end, onEndChange, detail, minThumbGap, }: SliderProps): import("react/jsx-runtime").JSX.Element;

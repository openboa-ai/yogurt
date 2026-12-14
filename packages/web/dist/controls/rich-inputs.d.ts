import { type ControlSize } from "../foundation/foundation.js";
import type { Choices } from "./choice-controls.js";
import type { FieldInfo } from "./form-helpers.js";
export declare function Combobox({ id, label, options, value, onValueChange, disabled, invalid, name, help, error, layout, hiddenLabel, placeholder, size, className, }: Choices & Pick<FieldInfo, "id" | "help" | "error" | "layout" | "hiddenLabel"> & {
    placeholder?: string;
    size?: ControlSize;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function FileDrop({ label, onFiles, accept, multiple, disabled, progress, className, }: {
    label: string;
    onFiles: (files: File[]) => void;
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
    progress?: number;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function TokenInput({ id, label, help, error, layout, hiddenLabel, values, onValuesChange, placeholder, disabled, className, }: FieldInfo & {
    values: string[];
    onValuesChange: (values: string[]) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;

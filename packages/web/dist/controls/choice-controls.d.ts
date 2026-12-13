import { type ComponentProps } from "react";
import { type ControlSize, type Option } from "../foundation/foundation.js";
import { BinaryGate, type BinaryGateProps } from "./atelier.js";
import { type FieldInfo } from "./form-helpers.js";
export { BinaryGate, type BinaryGateProps };
type StandardSelectProps = FieldInfo & Omit<ComponentProps<"select">, "size" | "value" | "defaultValue" | "onChange"> & {
    options: Option[];
    placeholder?: string;
    size?: ControlSize;
    controlSize?: ControlSize;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    onChange?: React.ChangeEventHandler<HTMLSelectElement>;
};
export declare function Select({ id, label, help, error, layout, hiddenLabel, options, placeholder, size, controlSize, value, defaultValue, onValueChange, onChange, name, disabled, required, className, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, autoComplete: _autoComplete, form: _form, multiple: _multiple, ...restProps }: StandardSelectProps): import("react/jsx-runtime").JSX.Element;
interface Checkable {
    id?: string;
    label: string;
    name?: string;
    value?: string;
    className?: string;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    onFocus?: React.FocusEventHandler<HTMLButtonElement>;
    onBlur?: React.FocusEventHandler<HTMLButtonElement>;
}
export declare function Switch({ label, help, id, className, disabled, invalid, presentation, variant, offLabel, onLabel, checked, defaultChecked, onCheckedChange, ...props }: Checkable & {
    help?: string;
    presentation?: "row" | "inset";
    variant?: "default" | "gate";
    offLabel?: string;
    onLabel?: string;
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (value: boolean) => void;
}): import("react/jsx-runtime").JSX.Element;
export declare function Checkbox({ label, help, error, id, className, disabled, invalid, ...props }: Checkable & {
    help?: string;
    error?: string;
    checked?: boolean | "indeterminate";
    defaultChecked?: boolean | "indeterminate";
    onCheckedChange?: (value: boolean | "indeterminate") => void;
}): import("react/jsx-runtime").JSX.Element;
export interface Choices {
    label: string;
    options: Option[];
    value: string;
    onValueChange: (value: string) => void;
    disabled?: boolean;
    invalid?: boolean;
    help?: string;
    error?: string;
    name?: string;
}
type SwatchOption = Option & {
    color: string;
    accessibleLabel: string;
    column?: number;
};
type RadioGroupProps = Omit<Choices, "options"> & ({
    presentation?: "standard" | "cards";
    options: Option[];
    columns?: never;
} | {
    presentation: "swatches";
    options: SwatchOption[];
    columns?: number;
});
export declare function RadioGroup({ label, options, value, onValueChange, disabled, invalid, help, error, name, presentation, columns, }: RadioGroupProps): import("react/jsx-runtime").JSX.Element;

import { type ComponentProps, type ReactNode } from "react";
import { type ControlSize } from "../foundation/foundation.js";
import { type FieldAttributes, type FieldInfo, type FieldLayout } from "./form-helpers.js";
export type { FieldLayout };
export declare function Label({ htmlFor, children, className, ...props }: ComponentProps<"label">): import("react/jsx-runtime").JSX.Element;
export declare function HelpText(props: ComponentProps<"p">): import("react/jsx-runtime").JSX.Element;
export declare function FieldError(props: ComponentProps<"p">): import("react/jsx-runtime").JSX.Element;
export declare function Field({ id, label, help, error, layout, hiddenLabel, labelEnd, className, children, }: FieldInfo & {
    labelEnd?: ReactNode;
    className?: string;
    children: (props: FieldAttributes) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function FieldGroup({ legend, description, className, children, ...props }: ComponentProps<"fieldset"> & {
    legend?: string;
    description?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function FormRow({ align, className, children, ...props }: ComponentProps<"div"> & {
    align?: "start" | "center" | "end" | "stretch";
}): import("react/jsx-runtime").JSX.Element;
type InputProps = Omit<ComponentProps<"input">, "size"> & FieldInfo & {
    size?: ControlSize;
    /** @deprecated Focus motion is built into Yogurt input CSS tokens; this compatibility prop is a no-op. */
    motion?: "spring";
    busy?: boolean;
};
export declare function TextField({ id, label, help, error, layout, hiddenLabel, className, value, defaultValue, motion: _motion, busy, size, onSelect, ...props }: InputProps): import("react/jsx-runtime").JSX.Element;
export declare function SearchField({ id, label, help, error, layout, hiddenLabel, value, onValueChange, placeholder, disabled, busy, name, onKeyDown, size, }: FieldInfo & {
    value: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    busy?: boolean;
    name?: string;
    onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
    size?: ControlSize;
}): import("react/jsx-runtime").JSX.Element;
export declare function Textarea({ id, label, help, error, layout, hiddenLabel, className, value, defaultValue, onSubmit, onSelect, suggestion, showCount, busy, rows, ...props }: FieldInfo & ComponentProps<"textarea"> & {
    suggestion?: string;
    showCount?: boolean;
    busy?: boolean;
}): import("react/jsx-runtime").JSX.Element;

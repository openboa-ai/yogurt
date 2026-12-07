import { type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import { type ControlSize, type IconName } from "../foundation/foundation.js";
export type ButtonSize = ControlSize;
export type ButtonStatus = "idle" | "pending" | "success" | "error";
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    emphasis?: "filled" | "soft" | "quiet";
    tone?: "neutral" | "brand" | "danger";
    size?: ButtonSize;
    shape?: "rounded" | "pill";
    pending?: boolean;
    pendingLabel?: string;
    status?: ButtonStatus;
    statusLabel?: string;
    ref?: Ref<HTMLButtonElement>;
}
export declare function Button({ emphasis, tone, size, shape, pending, pendingLabel, status, statusLabel, children, type, className, onClick, ...props }: ButtonProps): import("react/jsx-runtime").JSX.Element;
export declare function IconButton({ label, icon, ...props }: Omit<ButtonProps, "children"> & {
    label: string;
    icon: IconName;
}): import("react/jsx-runtime").JSX.Element;
export declare function ButtonGroup({ label, justify, toolbar, className, children, }: {
    label: string;
    justify?: "start" | "center" | "end" | "between";
    toolbar?: boolean;
    className?: string;
    children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function BottomAction({ children, label, fixed, }: {
    children: ReactNode;
    label?: string;
    fixed?: boolean;
}): import("react/jsx-runtime").JSX.Element;
export declare function CopyButton({ value, onCopy, presentation, size, label, copiedLabel, errorLabel, className, }: {
    value: string;
    onCopy?: (text: string) => Promise<void>;
    presentation?: "standard" | "quiet";
    size?: ButtonSize;
    label?: string;
    copiedLabel?: string;
    errorLabel?: string;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;

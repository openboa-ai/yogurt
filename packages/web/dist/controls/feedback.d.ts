import { createToaster, toast } from "@ui-sdk/react/toast";
import { type ReactNode } from "react";
import { type Tone } from "../foundation/foundation.js";
export { createToaster, toast };
export declare function Badge({ children, tone, variant, dot, className, }: {
    children: ReactNode;
    tone?: Tone;
    variant?: "soft" | "outline";
    dot?: boolean;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function Status({ children, tone, pulse, dotOnly, label, className, }: {
    children?: ReactNode;
    tone?: Exclude<Tone, "accent">;
    pulse?: boolean;
    dotOnly?: boolean;
    label?: string;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function Notice({ title, children, tone, action, urgent, className, }: {
    title: string;
    children?: ReactNode;
    tone?: Tone;
    action?: ReactNode;
    urgent?: boolean;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function Skeleton({ label, lines, className, }: {
    label?: string;
    lines?: number;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ProgressComparisonItem {
    id: string;
    label: string;
    value: number;
    tone?: "chart-1" | "chart-2" | "chart-3" | "chart-4" | "neutral" | "brand" | "success" | "warning" | "danger";
}
export declare function Progress({ label, value, max, presentation, segments, items, valueLabel, className, }: {
    label: string;
    value?: number;
    max?: number;
    presentation?: "bar" | "segmented" | "comparison";
    segments?: number;
    items?: readonly ProgressComparisonItem[];
    valueLabel?: string;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface MeterCategory {
    id: string;
    label: string;
    amount: number;
    detail?: ReactNode;
}
export declare function Meter({ label, used, capacity, unit, categories, className, }: {
    label: string;
    used: number;
    capacity: number;
    unit?: string;
    categories?: readonly MeterCategory[];
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function Toast({ message, onDismiss, tone, }: {
    message: string;
    onDismiss: () => void;
    tone?: "neutral" | "success" | "warning" | "danger";
}): import("react/jsx-runtime").JSX.Element;
export declare function ToastViewport({ toaster, label, className, }: {
    toaster?: ReturnType<typeof createToaster<ReactNode>>;
    label?: string;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;

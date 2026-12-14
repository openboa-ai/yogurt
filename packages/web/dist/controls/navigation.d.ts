import { type ComponentProps, type ReactNode } from "react";
import { type IconName, type Option } from "../foundation/foundation.js";
import { type ButtonProps } from "./actions.js";
import { type CoordinateOption, CoordinateRail, type CoordinateRailProps } from "./coordinate-rail.js";
export { type CoordinateOption, CoordinateRail, type CoordinateRailProps };
import type { Choices } from "./choice-controls.js";
export declare function Link({ emphasis, tone, size, className, children, rel, target, ...props }: ComponentProps<"a"> & {
    href: string;
    emphasis?: ButtonProps["emphasis"];
    tone?: ButtonProps["tone"];
    size?: ButtonProps["size"];
}): import("react/jsx-runtime").JSX.Element;
export interface Destination {
    id: string;
    label: string;
    href: string;
}
export declare function Breadcrumb({ items, label, }: {
    items: Destination[];
    label?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface SegmentedOption extends Option {
    count?: number;
    index?: string;
}
export declare function SegmentedControl({ label, options, value, onValueChange, disabled, invalid, help, error, name, size, variant, fullWidth, className, }: Omit<Choices, "options"> & {
    options: SegmentedOption[];
    size?: "compact" | "regular";
    variant?: "default" | "rail";
    fullWidth?: boolean;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function Tabs({ label, items, value, onValueChange, presentation, transition, className, }: {
    label: string;
    items: {
        id: string;
        label: string;
        panel?: ReactNode;
        icon?: IconName;
        count?: number;
        disabled?: boolean;
    }[];
    value: string;
    onValueChange: (id: string) => void;
    presentation?: "underline" | "pill" | "dock";
    transition?: "optical" | "none";
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function Pagination({ page, pages, onPageChange, label, }: {
    page: number;
    pages: number;
    onPageChange: (page: number) => void;
    label?: string;
}): import("react/jsx-runtime").JSX.Element | null;

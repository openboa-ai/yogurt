import type { ReactNode } from "react";
import { type ControlSize, type Option } from "../foundation/foundation.js";
export { type RoutineRecord, RoutineRow } from "./operations.js";
export { type ResourceKind, ResourceRow, resourceLabels, ThreadRow, type WorkspaceResource, type WorkspaceThread, } from "./project-workspace.js";
export declare function FilterBar({ label, placeholder, query, onQueryChange, size, hiddenLabel, children, }: {
    label?: string;
    placeholder?: string;
    query: string;
    onQueryChange: (s: string) => void;
    size?: ControlSize;
    hiddenLabel?: boolean;
    children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function List({ label, divided, layout, minWidth, className, children, }: {
    label: string;
    divided?: boolean;
    layout?: "stack" | "grid";
    minWidth?: number;
    className?: string;
    children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function GridList({ label, items, minWidth, }: {
    label: string;
    items: {
        id: string;
        content: ReactNode;
    }[];
    minWidth?: number;
}): import("react/jsx-runtime").JSX.Element;
export declare function ListHeader({ title, detail, action, }: {
    title: string;
    detail?: string;
    action?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function ListRow({ title, inlineMeta, unread, description, leading, value, actions, trailing, separator, href, onActivate, current, selected, className, }: {
    title: string;
    inlineMeta?: ReactNode;
    unread?: boolean;
    description?: string;
    leading?: ReactNode;
    value?: ReactNode;
    actions?: ReactNode;
    trailing?: ReactNode;
    separator?: boolean;
    href?: string;
    onActivate?: () => void;
    current?: boolean;
    selected?: boolean;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function SelectionList({ label, options, selected, onValueChange, selectAllLabel, }: {
    label: string;
    options: Option[];
    selected: string[];
    onValueChange: (ids: string[]) => void;
    selectAllLabel?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function EmptyResult({ query, onClear, title, empty, description, children, action, className, }: {
    query?: string;
    onClear?: () => void;
    title?: string;
    empty?: string;
    description?: ReactNode;
    children?: ReactNode;
    action?: ReactNode;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;

import { type ReactNode } from "react";
import { type IconName, type Option } from "../foundation/foundation.js";
import { Disclosure, DisclosureRow } from "./layers.js";
export { Disclosure, DisclosureRow };
import { type Destination } from "./navigation.js";
export type AccordionItemDef = {
    id: string;
    title: string;
    content: ReactNode;
    disabled?: boolean;
};
export type AccordionProps = {
    label: string;
    items: AccordionItemDef[];
    multiple?: boolean;
    children?: undefined;
} | {
    label: string;
    children: ReactNode;
    initiallyOpen?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
    items?: undefined;
    multiple?: undefined;
};
export declare function Accordion(props: AccordionProps): import("react/jsx-runtime").JSX.Element;
type CommandProps = {
    label: string;
    title?: string;
    items: (Option & {
        hint?: string;
        icon?: IconName;
        shortcut?: string;
    })[];
    onSelect: (id: string) => void;
};
export declare function ContextMenu({ label, items, onSelect, children, }: CommandProps & {
    children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function Command({ label, title, items, onSelect, presentation, triggerText, }: CommandProps & {
    presentation?: "dialog" | "inline";
    triggerText?: string;
}): import("react/jsx-runtime").JSX.Element;
type NavbarProps = {
    className?: string;
    action?: ReactNode;
} & ({
    variant?: "back";
    label: string;
    onBack: () => void;
} | {
    variant: "sections";
    label: string;
    identity: ReactNode;
    destinations: Destination[];
    current: string;
    currentKind?: "page" | "location";
    expanded: boolean;
    onExpandedChange: (expanded: boolean) => void;
});
export declare function Navbar(props: NavbarProps): import("react/jsx-runtime").JSX.Element;
type DateValue = {
    label: string;
    value?: string;
    onValueChange: (date: string) => void;
    min?: string;
    max?: string;
    className?: string;
};
export declare function Calendar({ label, value, min, max, onValueChange, className }: DateValue): import("react/jsx-runtime").JSX.Element;
export interface TreeNode {
    id: string;
    label: string;
    icon?: IconName;
    badge?: ReactNode;
    disabled?: boolean;
    children?: readonly TreeNode[];
}
export declare function Tree({ label, items, value, defaultValue, onValueChange, expanded, defaultExpanded, onExpandedChange, className, }: {
    label: string;
    items: readonly TreeNode[];
    value?: string | null;
    defaultValue?: string;
    onValueChange?: (id: string | null) => void;
    expanded?: string[];
    defaultExpanded?: string[];
    onExpandedChange?: (ids: string[]) => void;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;

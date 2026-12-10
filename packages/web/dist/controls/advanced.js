"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger, Accordion as SDKAccordion, } from "@ui-sdk/react/accordion";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { CalendarDay, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious, CalendarWeekday, CalendarWeekdays, CalendarWeeks, Calendar as SDKCalendar, } from "@ui-sdk/react/calendar";
import { CommandEmpty, CommandInput, CommandItem, CommandList, Command as SDKCommand, } from "@ui-sdk/react/command";
import { Menu, MenuContent, MenuContextTrigger, MenuItem } from "@ui-sdk/react/menu";
import { Tree as SDKTree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel, } from "@ui-sdk/react/tree";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cssVars, cx, Icon } from "../foundation/foundation.js";
import { Button, IconButton } from "./actions.js";
import { Dialog } from "./layers.js";
import { Link } from "./navigation.js";
function nextVerticalIndex(key, index, length) {
    switch (key) {
        case "ArrowDown":
            return (index + 1) % length;
        case "ArrowUp":
            return (index + length - 1) % length;
        case "Home":
            return 0;
        case "End":
            return length - 1;
        default:
            return undefined;
    }
}
export function Accordion({ label, items, multiple = false, }) {
    const [openItems, setOpenItems] = useState([]);
    return (_jsx(SDKAccordion, { multiple: multiple, collapsible: true, className: "yg-accordion", "aria-label": label, value: openItems, onValueChange: (next, details) => {
            if (next.some((id) => !openItems.includes(id) && !items.some((item) => item.id === id && !item.disabled))) {
                details.cancel();
                return;
            }
            setOpenItems(next);
        }, onKeyDownCapture: (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
                return;
            if (!(event.target instanceof HTMLElement))
                return;
            const current = event.target.closest("button[data-yg-accordion-id]");
            if (current?.closest(".yg-accordion") !== event.currentTarget)
                return;
            const enabled = items.filter((item) => !item.disabled);
            const index = enabled.findIndex((item) => item.id === current.dataset.ygAccordionId);
            if (index < 0)
                return;
            const next = nextVerticalIndex(event.key, index, enabled.length);
            const target = next === undefined ? undefined : enabled[next];
            if (!target)
                return;
            event.preventDefault();
            [...event.currentTarget.querySelectorAll("button[data-yg-accordion-id]")]
                .find((button) => button.dataset.ygAccordionId === target.id)
                ?.focus();
        }, children: items.map((item) => (_jsxs(AccordionItem, { value: item.id, disabled: item.disabled, children: [_jsx(AccordionHeader, { children: _jsxs(AccordionTrigger, { "data-yg-accordion-id": item.id, render: (props, state) => (_jsx("button", { ...props, disabled: state.disabled, "data-state": state.open ? "open" : "closed" })), children: [item.title, _jsx(Icon, { name: "down", size: 14 })] }) }), _jsx(AccordionPanel, { className: "yg-accordion-content", render: (props, state) => (_jsx("div", { ...props, "data-state": state.open ? "open" : "closed", "aria-hidden": !state.open || undefined, inert: !state.open || undefined })), children: _jsx("div", { className: "yg-accordion-inner", children: item.content }) })] }, item.id))) }));
}
export function ContextMenu({ label, items, onSelect, children, }) {
    return (_jsxs(Menu, { loop: true, children: [_jsx(MenuContextTrigger, { className: "yg-context-target", tabIndex: 0, "aria-label": label, children: children }), _jsx(MenuContent, { className: "yg-popup-menu", "aria-label": label, collisionPadding: 8, render: (props, state) => (_jsx("div", { ...props, "aria-hidden": !state.open || undefined, inert: !state.open })), children: items.map((item) => (_jsx(MenuItem, { value: item.id, label: item.label, disabled: item.disabled, render: _jsx(SDKButton, { type: "button" }), onSelect: () => onSelect(item.id), children: item.label }, item.id))) })] }));
}
export function Command({ label, title = label, items, onSelect, presentation = "dialog", triggerText = label, }) {
    const inline = presentation === "inline";
    const container = useRef(null);
    const trigger = useRef(null);
    const input = useRef(null);
    const previousOpen = useRef(false);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [highlighted, setHighlighted] = useState(null);
    const panelId = useId();
    const shown = inline
        ? items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()))
        : [];
    const marker = shown.findIndex((item) => item.id === highlighted);
    useLayoutEffect(() => {
        if (!inline)
            return;
        if (open)
            input.current?.focus();
        else if (previousOpen.current)
            trigger.current?.focus();
        previousOpen.current = open;
    }, [inline, open]);
    useEffect(() => {
        const node = container.current;
        if (!inline || !node)
            return;
        const handleKeyDown = (event) => {
            if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                if (open) {
                    setOpen(false);
                }
                else {
                    setQuery("");
                    setHighlighted(null);
                    setOpen(true);
                }
            }
        };
        node.addEventListener("keydown", handleKeyDown);
        return () => node.removeEventListener("keydown", handleKeyDown);
    }, [inline, open]);
    function start() {
        setQuery("");
        setHighlighted(null);
        setOpen(true);
    }
    const panel = (inline || open) && (_jsxs(SDKCommand, { query: query, onQueryChange: setQuery, onValueChange: inline ? setHighlighted : undefined, filter: "contains", loop: true, onAction: (id) => {
            if (!open)
                return;
            setOpen(false);
            onSelect(id);
        }, style: inline
            ? cssVars({
                "--yg-command-index": marker < 0 ? shown.findIndex((item) => !item.disabled) : marker,
            })
            : undefined, children: [_jsxs("div", { className: "yg-command-search", children: [_jsx(Icon, { name: "search", size: 14 }), _jsx(CommandInput, { ref: input, autoFocus: !inline, "aria-label": "Find a command", placeholder: inline ? "Type a command" : "Find a command", onKeyDown: (event) => {
                            if (!event.nativeEvent.isComposing && inline && event.key === "Escape") {
                                event.stopPropagation();
                                setOpen(false);
                            }
                        } })] }), _jsxs(CommandList, { className: "yg-command-list", "aria-label": "Commands", children: [inline && shown.some((item) => !item.disabled) && (_jsx("span", { className: "yg-inline-command-marker", "aria-hidden": "true" })), items.map((item) => (_jsx(CommandItem, { value: item.id, label: item.label, disabled: item.disabled, shortcut: inline && open && item.shortcut ? `alt+${item.shortcut}` : undefined, "aria-describedby": !inline && item.hint ? `${panelId}-${item.id}` : undefined, children: ({ highlighted }) => (_jsxs(_Fragment, { children: [!inline && item.icon && _jsx(Icon, { name: item.icon, size: 14 }), _jsxs("span", { className: "yg-command-copy", children: [_jsx("span", { children: item.label }), !inline && item.hint && (_jsx("span", { className: "yg-help", id: `${panelId}-${item.id}`, children: item.hint }))] }), inline && item.shortcut ? (_jsx("span", { "aria-hidden": "true", children: _jsx("kbd", { title: `Alt + ${item.shortcut}`, children: item.shortcut }) })) : (highlighted && (_jsx("span", { "aria-hidden": "true", children: _jsx("kbd", { children: "\u21B5" }) })))] })) }, item.id)))] }), _jsx(CommandEmpty, { className: "yg-help", children: "No matching commands" })] }));
    if (inline) {
        return (_jsxs("div", { ref: container, className: "yg-inline-command", "data-open": open, children: [_jsxs("button", { ref: trigger, className: "yg-inline-command-trigger", type: "button", onClick: start, inert: open, "aria-label": label, "aria-expanded": open, "aria-controls": panelId, "aria-keyshortcuts": "Meta+K Control+K", children: [_jsx(Icon, { name: "search", size: 14 }), _jsx("span", { children: triggerText }), _jsx("kbd", { children: "\u2318K" })] }), _jsx("div", { className: "yg-inline-command-panel", id: panelId, inert: !open, "aria-hidden": !open || undefined, "data-agent-hidden": !open || undefined, children: panel })] }));
    }
    return (_jsxs(_Fragment, { children: [_jsx(Button, { emphasis: "soft", onClick: start, children: label }), _jsx(Dialog, { open: open, onOpenChange: setOpen, title: title, children: panel })] }));
}
export function Navbar(props) {
    const navigationId = useId();
    const header = useRef(null);
    const toggle = useRef(null);
    const sectionsOpen = props.variant === "sections" && props.expanded;
    const onExpandedChange = props.variant === "sections" ? props.onExpandedChange : undefined;
    useLayoutEffect(() => {
        if (sectionsOpen && document.activeElement === toggle.current) {
            document.getElementById(navigationId)?.querySelector("a")?.focus();
        }
    }, [navigationId, sectionsOpen]);
    useEffect(() => {
        const node = header.current;
        if (!sectionsOpen || !node || !onExpandedChange)
            return;
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onExpandedChange(false);
                toggle.current?.focus();
            }
        };
        node.addEventListener("keydown", handleKeyDown);
        return () => node.removeEventListener("keydown", handleKeyDown);
    }, [sectionsOpen, onExpandedChange]);
    const className = cx("yg-navbar", props.className);
    if (props.variant === "sections") {
        return (_jsxs("header", { ref: header, className: className, "data-variant": "sections", children: [_jsx("div", { className: "yg-navbar-identity", children: props.identity }), _jsx("nav", { id: navigationId, "aria-label": props.label, className: "yg-nav-list", "data-orientation": "horizontal", "data-expanded": props.expanded, children: props.destinations.map((item) => (_jsx(Link, { href: item.href, "aria-current": item.id === props.current ? (props.currentKind ?? "page") : undefined, children: item.label }, item.id))) }), _jsxs("div", { className: "yg-navbar-actions", children: [_jsx(IconButton, { ref: toggle, className: "yg-navbar-toggle", icon: props.expanded ? "close" : "menu", label: props.expanded ? "Close menu" : "Open menu", "aria-controls": navigationId, "aria-expanded": props.expanded, onClick: () => props.onExpandedChange(!props.expanded) }), props.action] })] }));
    }
    return (_jsxs("header", { className: className, children: [_jsx(IconButton, { icon: "back", label: "Go back", onClick: props.onBack }), _jsx("strong", { children: props.label }), props.action] }));
}
function validIsoDate(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value))
        return undefined;
    const [y, m, d] = value.split("-").map(Number);
    if (y === undefined || m === undefined || d === undefined)
        return undefined;
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
        return undefined;
    }
    return value;
}
export function Calendar({ label, value, min, max, onValueChange, className }) {
    const selected = validIsoDate(value) ?? null;
    const minDate = validIsoDate(min);
    const maxDate = validIsoDate(max);
    return (_jsxs(SDKCalendar, { "aria-label": label, className: cx("yg-calendar", className), value: selected, defaultMonth: (selected ?? minDate)?.slice(0, 7), min: minDate, max: maxDate, showOutsideDays: false, onValueChange: (next) => {
            if (typeof next === "string" && next)
                onValueChange(next);
        }, children: [_jsxs("div", { className: "yg-calendar-header", children: [_jsx(CalendarPrevious, { className: "yg-button yg-icon-button yg-calendar-nav", "data-emphasis": "quiet", "data-control-size": "compact", "aria-label": "Previous month", children: _jsx(Icon, { name: "back", size: 14 }) }), _jsx(CalendarHeading, { className: "yg-calendar-heading" }), _jsx(CalendarNext, { className: "yg-button yg-icon-button yg-calendar-nav", "data-emphasis": "quiet", "data-control-size": "compact", "aria-label": "Next month", children: _jsx(Icon, { name: "next", size: 14 }) })] }), _jsxs(CalendarGrid, { className: "yg-calendar-grid", children: [_jsx(CalendarWeekdays, { className: "yg-calendar-weekdays", children: (index) => _jsx(CalendarWeekday, { index: index, className: "yg-calendar-weekday" }) }), _jsx(CalendarWeeks, { className: "yg-calendar-weeks", children: (cell) => _jsx(CalendarDay, { value: cell.date, className: "yg-calendar-day" }) })] })] }));
}
function renderTreeNodes(nodes) {
    return nodes.map((node) => {
        const hasChildren = Boolean(node.children && node.children.length > 0);
        return (_jsxs(TreeItem, { value: node.id, disabled: node.disabled, className: "yg-tree-item", children: [_jsxs(TreeItemLabel, { className: "yg-tree-row", children: [hasChildren ? (_jsx(TreeItemIndicator, { className: "yg-tree-chevron", children: _jsx(Icon, { name: "next", size: 14 }) })) : (_jsx("span", { className: "yg-tree-spacer", "aria-hidden": "true" })), _jsx(Icon, { name: node.icon ?? (hasChildren ? "folder" : "file"), size: 14, className: "yg-tree-icon" }), _jsx("span", { className: "yg-tree-label", children: node.label }), node.badge && _jsx("span", { className: "yg-tree-badge", children: node.badge })] }), hasChildren && node.children && (_jsx(TreeGroup, { className: "yg-tree-group", children: renderTreeNodes(node.children) }))] }, node.id));
    });
}
export function Tree({ label, items, value, defaultValue, onValueChange, expanded, defaultExpanded, onExpandedChange, className, }) {
    return (_jsx(SDKTree, { "aria-label": label, className: cx("yg-tree", className), value: value, defaultValue: defaultValue, onValueChange: (next) => {
            if (onValueChange) {
                onValueChange(Array.isArray(next) ? (next[0] ?? null) : (next ?? null));
            }
        }, expanded: expanded, defaultExpanded: defaultExpanded, onExpandedChange: (next) => onExpandedChange?.(next), children: renderTreeNodes(items) }));
}

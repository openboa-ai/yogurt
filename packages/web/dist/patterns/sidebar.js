"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, } from "react";
import { Button, IconButton } from "../controls/actions.js";
import { cssVars, cx, Icon } from "../foundation/foundation.js";
const SidebarContext = createContext(null);
export function SidebarLayout({ label, navigation, children, edge = "start", variant = "inset", collapse = "rail", collapsed, defaultCollapsed = false, onCollapsedChange, width = "16rem", compactAt = 620, className, style, }) {
    const root = useRef(null);
    const panel = useRef(null);
    const dialog = useRef(null);
    const focusReturn = useRef(null);
    const controls = useId();
    const [compact, setCompact] = useState(false);
    const [drawer, setDrawer] = useState(false);
    const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
    const isCollapsed = collapse !== "none" && (collapsed ?? internalCollapsed);
    const rail = !compact && isCollapsed && collapse === "rail";
    const showOverlay = compact && drawer;
    const panelHidden = !compact && isCollapsed && collapse === "hide";
    useLayoutEffect(() => {
        const frame = root.current;
        if (!panelHidden || !frame || !panel.current?.contains(frame.ownerDocument.activeElement))
            return;
        const trigger = [...frame.querySelectorAll("button[aria-controls]")].find((button) => button.getAttribute("aria-controls") === controls && !panel.current?.contains(button));
        trigger?.focus();
    }, [controls, panelHidden]);
    useLayoutEffect(() => {
        const frame = root.current;
        if (!frame)
            return;
        function update(size) {
            const narrow = size < compactAt;
            setCompact(narrow);
            if (!narrow)
                setDrawer(false);
        }
        update(frame.getBoundingClientRect().width);
        const observer = new ResizeObserver(([entry]) => {
            if (entry)
                update(entry.contentRect.width);
        });
        observer.observe(frame);
        return () => observer.disconnect();
    }, [compactAt]);
    useLayoutEffect(() => {
        const layer = dialog.current;
        if (!layer || !showOverlay)
            return;
        layer.showModal();
        return () => {
            if (layer.open)
                layer.close();
            const target = focusReturn.current;
            if (target?.isConnected && target.getClientRects().length)
                target.focus();
            focusReturn.current = null;
        };
    }, [showOverlay]);
    function updateCollapse(value) {
        if (collapse === "none")
            return;
        if (collapsed === undefined)
            setInternalCollapsed(value);
        if (value !== isCollapsed)
            onCollapsedChange?.(value);
    }
    const state = {
        controls,
        expanded: compact ? showOverlay : !isCollapsed,
        canToggle: compact || collapse !== "none",
        rail,
        toggle: (opener) => {
            if (compact) {
                if (!showOverlay)
                    focusReturn.current = opener;
                setDrawer(!showOverlay);
            }
            else
                updateCollapse(!isCollapsed);
        },
        openPanel: () => updateCollapse(false),
        dismiss: () => setDrawer(false),
    };
    return (_jsx(SidebarContext.Provider, { value: state, children: _jsxs("div", { ref: root, className: cx("yg-sidebar-layout", className), "data-edge": edge, "data-variant": variant, "data-compact": compact, "data-panel": compact || (isCollapsed && collapse === "hide") ? "hidden" : rail ? "rail" : "full", style: cssVars({ "--yg-sidebar-width": width }, style), children: [compact ? (_jsxs("dialog", { ref: dialog, id: controls, "aria-label": label, className: "yg-sidebar-drawer", onCancel: (event) => {
                        event.preventDefault();
                        state.dismiss();
                    }, onKeyDown: (event) => {
                        if (!event.defaultPrevented && event.key === "Escape") {
                            event.preventDefault();
                            state.dismiss();
                        }
                    }, onClick: (event) => {
                        if (event.target instanceof Element &&
                            event.target.closest(".yg-agent-row, [data-sidebar-dismiss]")) {
                            state.dismiss();
                            return;
                        }
                        if (event.target !== event.currentTarget)
                            return;
                        const bounds = event.currentTarget.getBoundingClientRect();
                        if (event.clientX < bounds.left ||
                            event.clientX > bounds.right ||
                            event.clientY < bounds.top ||
                            event.clientY > bounds.bottom)
                            state.dismiss();
                    }, children: [_jsx("div", { className: "yg-sidebar-close", children: _jsx(IconButton, { icon: "close", label: `Close ${label.toLowerCase()}`, onClick: state.dismiss }) }), navigation] })) : (_jsx("aside", { ref: panel, id: controls, className: "yg-sidebar-panel", "aria-label": label, "aria-hidden": panelHidden || undefined, inert: panelHidden || undefined, children: navigation })), _jsx("div", { className: "yg-sidebar-main", children: children })] }) }));
}
export function SidebarTrigger({ label, showLabel = false, size = "regular", }) {
    const state = useContext(SidebarContext);
    if (!state)
        throw Error("Use SidebarTrigger inside SidebarLayout.");
    if (!state.canToggle)
        return null;
    const title = label ?? (state.expanded ? "Collapse navigation" : "Expand navigation");
    if (showLabel)
        return (_jsxs(Button, { emphasis: "quiet", size: size, "aria-controls": state.controls, "aria-expanded": state.expanded, onClick: (event) => state.toggle(event.currentTarget), children: [_jsx(Icon, { name: "menu" }), title] }));
    return (_jsx(IconButton, { icon: "menu", label: title, size: size, "aria-controls": state.controls, "aria-expanded": state.expanded, onClick: (event) => state.toggle(event.currentTarget) }));
}
export function SidebarHeader({ children, compact }) {
    const state = useContext(SidebarContext);
    return _jsx("header", { className: "yg-sidebar-header", children: state?.rail ? compact : children });
}
export function SidebarContent({ children, label = "Navigation", }) {
    return (_jsx("nav", { className: "yg-sidebar-content", "aria-label": label, children: children }));
}
export function SidebarFooter({ children, compact }) {
    const state = useContext(SidebarContext);
    return _jsx("footer", { className: "yg-sidebar-footer", children: state?.rail ? compact : children });
}
function Label({ children, icon, rail }) {
    return (_jsxs(_Fragment, { children: [icon != null && (_jsx("span", { className: "yg-sidebar-icon", "aria-hidden": "true", children: icon })), rail && icon == null && (_jsx("span", { className: "yg-sidebar-icon", "aria-hidden": "true", children: [...children.trim()][0]?.toUpperCase() ?? "·" })), !rail && _jsx("span", { className: "yg-sidebar-label", children: children })] }));
}
export function SidebarItem({ label, href, icon, active = false, disabled = false, badge, description, action, onSelect, }) {
    const state = useContext(SidebarContext);
    const rail = state?.rail ?? false;
    const descriptionId = useId();
    const attrs = {
        className: "yg-sidebar-item",
        "aria-current": active ? "page" : undefined,
        "aria-label": rail || description ? label : undefined,
        title: rail ? label : undefined,
        "aria-describedby": !rail && description ? descriptionId : undefined,
    };
    const body = description && !rail ? (_jsxs(_Fragment, { children: [icon && (_jsx("span", { className: "yg-sidebar-icon", "aria-hidden": "true", children: icon })), _jsxs("span", { className: "yg-sidebar-item-copy", children: [_jsx("span", { className: "yg-sidebar-label", children: label }), _jsx("span", { className: "yg-sidebar-item-description", id: descriptionId, children: description })] }), badge] })) : (_jsxs(_Fragment, { children: [_jsx(Label, { icon: icon, rail: rail, children: label }), !rail && badge, rail && badge != null && _jsx("span", { className: "yg-sidebar-rail-dot", "aria-hidden": "true" })] }));
    return (_jsxs("div", { className: "yg-sidebar-item-row", children: [href && !disabled ? (_jsx("a", { ...attrs, href: href, onClick: (event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                        return;
                    onSelect?.();
                    state?.dismiss();
                }, children: body })) : (_jsx("button", { ...attrs, type: "button", disabled: disabled, onClick: () => {
                    onSelect?.();
                    state?.dismiss();
                }, children: body })), !rail && action && _jsx("span", { className: "yg-sidebar-item-action", children: action })] }));
}
export function SidebarGroup({ label, children, action, }) {
    const id = useId();
    const rail = useContext(SidebarContext)?.rail;
    return (_jsxs("section", { className: "yg-sidebar-group", "aria-labelledby": label && !rail ? id : undefined, "aria-label": rail ? label : undefined, children: [!rail && (label || action) && (_jsxs("div", { className: "yg-sidebar-group-header", children: [label && _jsx("h3", { id: id, children: label }), action] })), children] }));
}
export function SidebarSubmenu({ label, icon, children, defaultOpen = false, containsCurrent = false, open: controlledOpen, onOpenChange, }) {
    const id = useId();
    const [localOpen, setLocalOpen] = useState(defaultOpen);
    const open = controlledOpen ?? localOpen;
    function setOpen(next) {
        if (controlledOpen === undefined)
            setLocalOpen(next);
        onOpenChange?.(next);
    }
    const state = useContext(SidebarContext);
    const rail = state?.rail ?? false;
    const expanded = !rail && open;
    return (_jsxs("div", { className: "yg-sidebar-submenu", children: [_jsxs("button", { type: "button", className: "yg-sidebar-item", "aria-controls": id, "data-contains-current": containsCurrent || undefined, "aria-expanded": expanded, "aria-label": rail ? label : undefined, title: rail ? label : undefined, onClick: () => {
                    if (rail) {
                        setOpen(true);
                        state?.openPanel();
                    }
                    else
                        setOpen(!open);
                }, children: [_jsx(Label, { icon: icon, rail: rail, children: label }), !rail && (_jsx("span", { className: "yg-sidebar-chevron", "aria-hidden": "true", children: _jsx(Icon, { name: "down" }) }))] }), _jsx("div", { id: id, className: "yg-sidebar-submenu-content", "data-expanded": expanded, "aria-hidden": !expanded, inert: !expanded, children: _jsx("div", { children: children }) })] }));
}

"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { CollapsiblePanel, CollapsibleTrigger, Collapsible as SDKCollapsible, } from "@ui-sdk/react/collapsible";
import { DialogContent, Dialog as SDKDialog } from "@ui-sdk/react/dialog";
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSeparator, MenuTrigger, } from "@ui-sdk/react/menu";
import { PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger, Popover as SDKPopover, } from "@ui-sdk/react/popover";
import { Tooltip as SDKTooltip, TooltipArrow, TooltipContent, TooltipTrigger, } from "@ui-sdk/react/tooltip";
import { cloneElement, Fragment, isValidElement, useEffect, useId, useRef, useState, } from "react";
import { cx, Icon } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";
import { Button, IconButton } from "./actions.js";
export function Disclosure({ label, children, initiallyOpen = false, open: controlledOpen, onOpenChange, className, }) {
    return (_jsxs(SDKCollapsible, { className: cx("yg-disclosure", className), defaultOpen: initiallyOpen, open: controlledOpen, onOpenChange: (next) => onOpenChange?.(next), children: [_jsxs(CollapsibleTrigger, { className: "yg-disclosure-trigger", children: [_jsx("span", { children: label }), _jsx(Icon, { name: "down", size: 14 })] }), _jsx(CollapsiblePanel, { className: "yg-disclosure-panel yg-disclosure-content", children: _jsx("div", { className: "yg-disclosure-body", children: children }) })] }));
}
export { Disclosure as DisclosureRow };
function useOutside(ref, close, open) {
    useEffect(() => {
        if (!open)
            return;
        const outside = (e) => {
            if (e.target instanceof Node && !ref.current?.contains(e.target))
                close();
        };
        document.addEventListener("pointerdown", outside, true);
        return () => document.removeEventListener("pointerdown", outside, true);
    }, [ref, close, open]);
}
export function ActionMenu({ presentation = "anchored", ...props }) {
    if (presentation === "expanding")
        return _jsx(ExpandingActionMenu, { ...props });
    const { label, items, onSelect, triggerText = label, triggerVariant = "button", triggerEmphasis, triggerSize = "regular", selectionIndicator, align, } = props;
    const hasLeadingRail = selectionIndicator === "leading" ||
        (selectionIndicator !== "none" && items.some((item) => item.checked !== undefined));
    const resolvedAlign = align ?? (triggerVariant === "more" ? "end" : "start");
    return (_jsxs(Menu, { loop: true, children: [triggerVariant === "more" ? (_jsx(MenuTrigger, { "aria-label": label, render: _jsx(IconButton, { icon: "more", label: label, emphasis: triggerEmphasis ?? "quiet", size: triggerSize, className: "yg-menu-more-trigger" }) })) : (_jsxs(MenuTrigger, { "aria-label": label, render: _jsx(Button, { emphasis: triggerEmphasis ?? "soft", size: triggerSize }), children: [triggerText, _jsx(Icon, { name: "down", size: 14 })] })), _jsx(MenuContent, { className: "yg-popup-menu", "data-selection-rail": hasLeadingRail ? "leading" : undefined, "aria-label": label, align: resolvedAlign, sideOffset: 6, collisionPadding: 8, render: (contentProps, state) => (_jsx("div", { ...contentProps, "aria-hidden": !state.open || undefined, inert: !state.open })), children: items.map((item, index) => {
                    const itemContent = (_jsxs(_Fragment, { children: [hasLeadingRail && (_jsx("span", { className: "yg-menu-check-rail", "aria-hidden": "true", children: item.checked && _jsx(Icon, { name: "check", size: 14 }) })), _jsx("span", { className: "yg-menu-item-label", children: item.label })] }));
                    return (_jsxs(Fragment, { children: [item.separatorBefore && index > 0 && _jsx(MenuSeparator, { className: "yg-menu-separator" }), item.checked !== undefined ? (_jsx(MenuCheckboxItem, { value: item.id, label: item.label, disabled: item.disabled, checked: item.checked, closeOnSelect: true, "data-tone": item.tone === "danger" ? "danger" : undefined, "data-checked": item.checked ? "" : undefined, render: _jsx(SDKButton, { type: "button" }), onCheckedChange: () => onSelect(item.id), children: itemContent })) : (_jsx(MenuItem, { value: item.id, label: item.label, disabled: item.disabled, "data-tone": item.tone === "danger" ? "danger" : undefined, render: _jsx(SDKButton, { type: "button" }), onSelect: () => onSelect(item.id), children: itemContent }))] }, item.id));
                }) })] }));
}
function nextMenuIndex(key, index, length) {
    switch (key) {
        case "ArrowDown":
            return (index + 1) % length;
        case "ArrowUp":
            return (index - 1 + length) % length;
        case "Home":
            return 0;
        case "End":
            return length - 1;
        default:
            return undefined;
    }
}
function useMenuRovingKeyDown({ enabled, currentId, setActive, close, trigger, }) {
    return (e) => {
        const index = enabled.findIndex((o) => o.id === currentId);
        if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            close(true);
            return;
        }
        if (e.key === "Tab") {
            trigger.current?.focus();
            close();
            return;
        }
        if (!enabled.length)
            return;
        const move = nextMenuIndex(e.key, index, enabled.length);
        const target = move === undefined ? undefined : enabled[move];
        if (target) {
            e.preventDefault();
            setActive(target.id);
        }
        else if (e.key.length === 1) {
            const ordered = [...enabled.slice(index + 1), ...enabled.slice(0, index + 1)];
            const match = ordered.find((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
            if (match)
                setActive(match.id);
        }
    };
}
function ExpandingActionMenu({ label, items, onSelect, triggerText = label }) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState();
    const area = useRef(null);
    const trigger = useRef(null);
    const menu = useId();
    const enabled = items.filter((i) => !i.disabled);
    const current = enabled.find((i) => i.id === active) ?? enabled[0];
    const activeId = current?.id;
    function show(last = false) {
        setActive((last ? enabled.at(-1) : enabled[0])?.id);
        setOpen(true);
    }
    function close(restore = false) {
        setOpen(false);
        if (restore)
            trigger.current?.focus();
    }
    useOutside(area, () => close(), open);
    const handleMenuKeyDown = useMenuRovingKeyDown({
        enabled,
        currentId: activeId,
        setActive,
        close,
        trigger,
    });
    useEffect(() => {
        if (!open)
            return;
        const selector = activeId !== undefined ? '[role="menuitem"][tabindex="0"]' : '[role="menu"]';
        const node = area.current?.querySelector(selector) ??
            area.current?.querySelector('[role="menu"]');
        node?.focus();
    }, [open, activeId]);
    useEffect(() => {
        const container = area.current;
        if (!open || !container)
            return;
        const handleFocusOut = (event) => {
            const next = event.relatedTarget;
            if (!(next instanceof Node) || !container.contains(next))
                setOpen(false);
        };
        container.addEventListener("focusout", handleFocusOut);
        return () => container.removeEventListener("focusout", handleFocusOut);
    }, [open]);
    const options = items.map((item) => (_jsx(SDKButton, { type: "button", role: "menuitem", "aria-disabled": !!item.disabled, tabIndex: activeId === item.id ? 0 : -1, onClick: () => {
            if (item.disabled)
                return;
            close(true);
            onSelect(item.id);
        }, children: item.label }, item.id)));
    return (_jsx(SDKPopover, { open: open, onOpenChange: setOpen, dismissible: false, children: _jsxs("div", { ref: area, className: "yg-action-menu-expanding", "data-open": open, children: [_jsxs(Button, { ref: trigger, emphasis: "soft", "aria-label": label, "aria-haspopup": "menu", "aria-expanded": open, "aria-controls": open ? menu : undefined, onClick: () => (open ? close() : show()), onKeyDown: (e) => {
                        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                            e.preventDefault();
                            show(e.key === "ArrowUp");
                        }
                    }, children: [triggerText, _jsxs("span", { className: "yg-action-menu-glyph", "aria-hidden": "true", children: [_jsx("i", {}), _jsx("i", {})] })] }), _jsx(PopoverContent, { inline: true, keepMounted: true, id: menu, role: "menu", "aria-label": label, tabIndex: -1, inert: !open, className: "yg-action-menu-fold", render: (props) => (_jsx("div", { ...props, id: menu, role: "menu", "aria-label": label, tabIndex: -1, hidden: false, "aria-hidden": !open || undefined, inert: !open })), onKeyDownCapture: handleMenuKeyDown, children: _jsx("div", { className: "yg-action-menu-options", children: options }) })] }) }));
}
export { PopoverClose, PopoverDescription, PopoverTitle };
export function Popover({ label, trigger, open, defaultOpen, onOpenChange, side = "bottom", align = "start", sideOffset = 6, className, children, }) {
    return (_jsxs(SDKPopover, { open: open, defaultOpen: defaultOpen, onOpenChange: (next) => onOpenChange?.(next), children: [trigger !== undefined ? (isValidElement(trigger) ? (_jsx(PopoverTrigger, { render: trigger })) : (_jsx(PopoverTrigger, { render: _jsx(Button, { emphasis: "soft" }), children: trigger }))) : (_jsx(PopoverTrigger, { render: _jsx(Button, { emphasis: "soft" }), children: label })), _jsx(PopoverContent, { side: side, align: align, sideOffset: sideOffset, collisionPadding: 8, className: cx("yg-popover", className), "aria-label": label, render: (props) => _jsx("div", { ...props, role: "dialog", "aria-label": label }), children: children })] }));
}
function Modal({ open, onOpenChange, title, description, children, sheet, side, }) {
    const ref = useRef(null);
    const drag = useRef(null);
    const id = useId();
    const bottomSheet = Boolean(sheet && side === "bottom");
    useEffect(() => {
        const dialog = ref.current;
        if (!dialog || !open)
            return;
        dialog.showModal();
        return () => {
            drag.current = null;
            dialog.removeAttribute("data-dragging");
            dialog.style.removeProperty("--yg-drag-distance");
            if (dialog.open)
                dialog.close();
        };
    }, [open]);
    return (_jsx(SDKDialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { keepMounted: true, inline: true, render: _jsx("dialog", { ref: ref, "aria-labelledby": id, "aria-describedby": description ? `${id}-desc` : undefined, "aria-hidden": !open || undefined, inert: !open, "data-side": sheet ? (side ?? "right") : undefined, className: cx("yg-dialog", sheet && (bottomSheet ? "yg-drawer" : "yg-sheet")), onCancel: (e) => {
                    e.preventDefault();
                    onOpenChange(false);
                } }), children: [bottomSheet && (_jsx("div", { className: "yg-drawer-grip", "aria-hidden": "true", onPointerDown: (event) => {
                        if (!event.isPrimary || event.button !== 0)
                            return;
                        event.currentTarget.setPointerCapture(event.pointerId);
                        drag.current = { id: event.pointerId, origin: event.clientY };
                        ref.current?.setAttribute("data-dragging", "");
                    }, onPointerMove: (event) => {
                        const start = drag.current;
                        if (start?.id !== event.pointerId)
                            return;
                        ref.current?.style.setProperty("--yg-drag-distance", `${Math.max(0, event.clientY - start.origin)}px`);
                    }, onPointerUp: (event) => {
                        const start = drag.current;
                        if (start?.id !== event.pointerId)
                            return;
                        const drawer = ref.current;
                        if (!drawer)
                            return;
                        const threshold = parseFloat(getComputedStyle(drawer).getPropertyValue("--yg-drawer-dismiss-distance"));
                        if (event.clientY - start.origin >= threshold)
                            onOpenChange(false);
                        event.currentTarget.releasePointerCapture(event.pointerId);
                    }, onLostPointerCapture: () => {
                        drag.current = null;
                        ref.current?.removeAttribute("data-dragging");
                        ref.current?.style.removeProperty("--yg-drag-distance");
                    } })), _jsxs("div", { className: "yg-modal-header", children: [_jsx("h2", { id: id, className: "yg-heading", children: title }), _jsx(IconButton, { icon: "close", label: words["action.close"], onClick: () => onOpenChange(false) })] }), description && (_jsx("p", { id: `${id}-desc`, className: "yg-help", children: description })), children] }) }));
}
export function Dialog(props) {
    return _jsx(Modal, { ...props });
}
export function Sheet({ side = "right", ...props }) {
    return _jsx(Modal, { ...props, sheet: true, side: side });
}
function isDescribedElement(node) {
    if (!isValidElement(node) || typeof node.props !== "object" || node.props === null)
        return false;
    if (!("aria-describedby" in node.props))
        return true;
    const value = node.props["aria-describedby"];
    return value === undefined || typeof value === "string";
}
export function Tooltip({ label, delay = 0, children, }) {
    const placeholderId = useId();
    const rawTrigger = children({ "aria-describedby": placeholderId });
    const triggerNode = isDescribedElement(rawTrigger) && rawTrigger.props["aria-describedby"] === placeholderId
        ? cloneElement(rawTrigger, { "aria-describedby": undefined })
        : rawTrigger;
    return (_jsxs(SDKTooltip, { delay: delay, closeDelay: 0, type: "description", children: [isValidElement(triggerNode) ? (_jsx(TooltipTrigger, { render: triggerNode })) : (_jsx(TooltipTrigger, { render: _jsx("span", {}), children: triggerNode })), _jsx(TooltipContent, { side: "top", sideOffset: 6, collisionPadding: 8, className: "yg-tip", "aria-label": label, children: label })] }));
}
export { TooltipArrow };

"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { PaginationNext, PaginationPrevious, Pagination as SDKPagination, } from "@ui-sdk/react/pagination";
import { SegmentedControl as SDKSegment, SegmentedControlIndicator, SegmentedControlItem, } from "@ui-sdk/react/segmented-control";
import { Tabs as SDKTabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { useLayoutEffect, useRef } from "react";
import { cx, Icon } from "../foundation/foundation.js";
import { Button } from "./actions.js";
import { animateTabMarker } from "./tab-motion.js";
export function Link({ emphasis, tone, size = "regular", className, children, ...props }) {
    if (emphasis) {
        return (_jsx("a", { ...props, className: cx("yg-button", "yg-action-link", className), "data-emphasis": emphasis, "data-tone": tone, "data-control-size": size, children: _jsx("span", { className: "yg-button-label", children: children }) }));
    }
    return (_jsx("a", { ...props, className: cx("yg-link", className), children: children }));
}
export function Breadcrumb({ items, label = "Breadcrumb", }) {
    return (_jsx("nav", { "aria-label": label, className: "yg-breadcrumb", children: _jsx("ol", { children: items.map((item, i) => (_jsxs("li", { children: [i > 0 && _jsx(Icon, { name: "next", size: 14 }), i === items.length - 1 ? (_jsx("span", { "aria-current": "page", children: item.label })) : (_jsx(Link, { href: item.href, children: item.label }))] }, item.id))) }) }));
}
export function SegmentedControl({ label, options, value, onValueChange, disabled, size = "regular", className, }) {
    return (_jsxs(SDKSegment, { className: cx("yg-segment", className), "data-size": size, "aria-label": label, value: value, disabled: disabled, loop: false, onValueChange: (v) => {
            if (v)
                onValueChange(v);
        }, children: [_jsx(SegmentedControlIndicator, { className: "yg-selection-marker", "data-ready": "", "aria-hidden": "true" }), options.map((o) => (_jsxs(SegmentedControlItem, { value: o.id, disabled: o.disabled, render: (props, state) => _jsx("button", { ...props, "data-state": state.checked ? "on" : "off" }), children: [_jsx("span", { children: o.label }), o.count !== undefined && (_jsx("span", { className: "yg-segment-count", "aria-hidden": "true", children: o.count }))] }, o.id)))] }));
}
function nextTabIndex(key, index, length, step) {
    switch (key) {
        case "ArrowRight":
            return (index + step + length) % length;
        case "ArrowLeft":
            return (index - step + length) % length;
        case "Home":
            return 0;
        case "End":
            return length - 1;
        default:
            return undefined;
    }
}
export function Tabs({ label, items, value, onValueChange, presentation = "pill", className, }) {
    const list = useRef(null);
    const marker = useRef(null);
    useLayoutEffect(() => {
        if (!list.current || !marker.current)
            return undefined;
        return animateTabMarker(marker.current, list.current, presentation);
    }, [presentation]);
    const enabled = items.filter((o) => !o.disabled);
    const selected = enabled.some((i) => i.id === value) ? value : enabled[0]?.id;
    return (_jsxs(SDKTabs, { className: cx("yg-tabs", className), "data-presentation": presentation, value: selected ?? null, onValueChange: (id) => {
            if (id !== null)
                onValueChange(id);
        }, children: [_jsxs(TabsList, { ref: list, "aria-label": label, onKeyDownCapture: (event) => {
                    if (!(event.target instanceof HTMLElement))
                        return;
                    const current = event.target.closest('[role="tab"]');
                    if (!items.some((item) => item.disabled))
                        return;
                    if (!current ||
                        !event.currentTarget.contains(current) ||
                        !enabled.length ||
                        event.altKey ||
                        event.ctrlKey ||
                        event.metaKey ||
                        event.shiftKey) {
                        return;
                    }
                    const index = enabled.findIndex((item) => item.id === current.dataset.ygTabId);
                    if (index < 0)
                        return;
                    const step = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
                    const next = nextTabIndex(event.key, index, enabled.length, step);
                    const target = next === undefined ? undefined : enabled[next];
                    if (!target)
                        return;
                    event.preventDefault();
                    const id = target.id;
                    [...event.currentTarget.querySelectorAll('[role="tab"]')]
                        .find((tab) => tab.dataset.ygTabId === id)
                        ?.focus();
                    onValueChange(id);
                }, children: [_jsx(TabsIndicator, { ref: marker, className: "yg-selection-marker", "aria-hidden": "true" }), items.map((o) => (_jsxs(TabsTab, { value: o.id, disabled: o.disabled, "data-yg-tab-id": o.id, onClick: () => {
                            if (o.id === selected)
                                onValueChange(o.id);
                        }, render: (props, state) => _jsx("button", { ...props, disabled: state.disabled }), children: [o.icon ? (_jsxs(_Fragment, { children: [_jsx(Icon, { name: o.icon, size: 14 }), _jsx("span", { className: "yg-tab-label", children: _jsx("span", { children: o.label }) })] })) : (o.label), o.count !== undefined && (_jsx("span", { className: "yg-segment-count", "aria-hidden": "true", children: o.count }))] }, o.id)))] }), items.some((o) => o.panel !== undefined) &&
                items.map((o) => (_jsx(TabsPanel, { value: o.id, keepMounted: true, tabIndex: 0, children: o.panel }, o.id)))] }));
}
export function Pagination({ page, pages, onPageChange, label = "Pages", }) {
    if (pages < 1)
        return null;
    return (_jsxs(SDKPagination, { "aria-label": label, className: "yg-inline yg-pagination", page: page, pageCount: pages, onPageChange: (next) => onPageChange(next), children: [_jsx(PaginationPrevious, { render: _jsx(Button, { emphasis: "quiet", size: "compact", disabled: page <= 1 }), children: "Previous" }), _jsxs("span", { className: "yg-meta", "aria-live": "polite", children: [_jsx("span", { className: "yg-pagination-value", children: page }, page), " ", "of ", pages] }), _jsx(PaginationNext, { render: _jsx(Button, { emphasis: "quiet", size: "compact", disabled: page >= pages }), children: "Next" })] }));
}

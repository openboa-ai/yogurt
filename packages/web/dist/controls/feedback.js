"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { MeterIndicator, MeterLabel, MeterTrack, MeterValue, Meter as SDKMeter, } from "@ui-sdk/react/meter";
import { Progress as SDKProgress } from "@ui-sdk/react/progress";
import { createToaster, Toast as SDKToast, ToastAction as SDKToastAction, ToastClose as SDKToastClose, ToastDescription as SDKToastDescription, ToastRegion as SDKToastRegion, ToastTitle as SDKToastTitle, toast, } from "@ui-sdk/react/toast";
import { useId, useState } from "react";
import { cssVars, cx, Icon } from "../foundation/foundation.js";
import { IconButton } from "./actions.js";
const SKELETON_LINE_KEYS = [
    "skeleton-1",
    "skeleton-2",
    "skeleton-3",
    "skeleton-4",
    "skeleton-5",
    "skeleton-6",
    "skeleton-7",
    "skeleton-8",
];
const PROGRESS_SEGMENT_KEYS = Array.from({ length: 32 }, (_, n) => `segment-${n + 1}`);
function progressSegmentState(index, filled, count) {
    if (filled === 0 || index > filled - 1)
        return "empty";
    if (index < filled - 1 || filled === count)
        return "filled";
    return "active";
}
export { createToaster, toast };
export function Badge({ children, tone = "neutral", variant = "soft", dot, className, }) {
    const isNumeric = typeof children === "number" || (typeof children === "string" && /^\d+$/.test(children.trim()));
    const showDot = dot ?? !isNumeric;
    return (_jsxs("span", { className: cx("yg-badge", className), "data-tone": tone, "data-variant": variant, "data-dot": showDot ? "true" : undefined, "data-numeric": isNumeric ? "true" : undefined, children: [showDot && _jsx("span", { className: "yg-badge-dot", "aria-hidden": "true" }), children] }));
}
export function Status({ children, tone = "neutral", pulse = false, dotOnly = false, label, className, }) {
    const visibleLabel = children ?? (dotOnly ? null : label);
    return (_jsxs("span", { className: cx("yg-status", className), "data-tone": tone, "data-pulse": pulse ? "true" : undefined, "data-dot-only": dotOnly ? "true" : undefined, role: "status", "aria-label": dotOnly ? label : undefined, children: [_jsx("span", { "aria-hidden": "true", className: "yg-status-dot" }), !dotOnly && visibleLabel != null && _jsx("span", { className: "yg-status-label", children: visibleLabel })] }));
}
export function Notice({ title, children, tone = "neutral", action, urgent = false, className, }) {
    return (_jsxs("div", { className: cx("yg-notice", className), "data-tone": tone, role: urgent ? "alert" : "note", children: [_jsx(Icon, { name: tone === "danger" || tone === "warning"
                    ? "alert"
                    : tone === "success"
                        ? "check-circle"
                        : "info", size: 16 }), _jsxs("div", { className: "yg-notice-body", children: [_jsx("strong", { children: title }), children && _jsx("div", { children: children })] }), action && _jsx("div", { className: "yg-notice-action", children: action })] }));
}
export function Skeleton({ label = "Loading", lines = 2, className, }) {
    return (_jsx("div", { role: "status", "aria-label": label, className: cx("yg-skeleton", className), children: SKELETON_LINE_KEYS.slice(0, Math.min(8, Math.max(1, lines))).map((lineKey) => (_jsx("span", { "aria-hidden": "true" }, lineKey))) }));
}
export function Progress({ label, value, max = 100, presentation = "bar", segments = 16, items, valueLabel, className, }) {
    const progressId = useId();
    const limit = Number.isFinite(max) ? Math.max(1, max) : 100;
    const current = value !== undefined && Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : undefined;
    const completion = current === undefined ? undefined : current / limit;
    const count = Math.min(32, Math.max(4, Math.round(segments)));
    const filled = completion === undefined ? 0 : Math.min(count, Math.max(0, Math.round(completion * count)));
    if (presentation === "comparison" && items && items.length > 0) {
        const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0) || 1;
        return (_jsxs("section", { className: cx("yg-progress yg-progress-comparison", className), "aria-label": label, children: [_jsxs("div", { className: "yg-progress-head", children: [_jsx("span", { children: label }), valueLabel && _jsx("span", { className: "yg-meta", children: valueLabel })] }), _jsx("div", { className: "yg-comparison-track", "aria-hidden": "true", children: items.map((item, idx) => (_jsx("span", { className: "yg-comparison-segment", "data-tone": item.tone ?? `chart-${(idx % 8) + 1}`, style: cssVars({
                            "--yg-segment-size": `${(Math.max(0, item.value) / total) * 100}%`,
                        }) }, item.id))) }), _jsx("div", { className: "yg-comparison-legend", children: items.map((item, idx) => (_jsxs("span", { className: "yg-comparison-item", children: [_jsx("i", { "data-tone": item.tone ?? `chart-${(idx % 8) + 1}`, "aria-hidden": "true" }), _jsx("span", { children: item.label }), _jsxs("span", { className: "yg-meta", children: [Math.round((Math.max(0, item.value) / total) * 100), "%"] })] }, item.id))) })] }));
    }
    return (_jsxs("label", { htmlFor: progressId, className: cx("yg-progress", className), "data-presentation": presentation, children: [_jsxs("span", { children: [_jsx("span", { className: "yg-progress-label", children: label }), (valueLabel !== undefined || completion !== undefined) && (_jsx("span", { className: "yg-meta", "aria-hidden": "true", children: valueLabel ?? `${Math.round((completion ?? 0) * 100)}%` }))] }), _jsx(SDKProgress, { value: current ?? null, max: limit, render: (props) => _jsx("progress", { ...props, id: progressId, value: current, max: limit }) }), presentation === "segmented" ? (_jsx("span", { className: "yg-progress-segments", "aria-hidden": "true", style: cssVars({ "--yg-progress-segments": count }), children: PROGRESS_SEGMENT_KEYS.slice(0, count).map((segKey, index) => (_jsx("span", { className: "yg-progress-segment", "data-state": progressSegmentState(index, filled, count) }, segKey))) })) : (_jsx("span", { className: "yg-progress-track", "aria-hidden": "true", style: cssVars({ "--yg-progress-completion": completion }), children: _jsx("span", {}) }))] }));
}
export function Meter({ label, used, capacity, unit = "%", categories = [], className, }) {
    const id = useId();
    const [expanded, setExpanded] = useState(null);
    const known = Number.isFinite(used) && Number.isFinite(capacity) && capacity > 0 && used >= 0;
    const clamped = known ? Math.min(used, capacity) : 0;
    const ratio = known ? clamped / capacity : 0;
    let remaining = clamped;
    const breakdown = categories.filter((c) => Number.isFinite(c.amount) && c.amount > 0);
    const bars = breakdown.map((category, index) => {
        const amount = Math.min(category.amount, remaining);
        remaining -= amount;
        return { id: category.id, fraction: known ? amount / capacity : 0, tone: index % 4 };
    });
    if (remaining > 0)
        bars.push({ fraction: remaining / capacity });
    const highlighted = bars.some((bar) => bar.id === expanded && bar.fraction > 0);
    return (_jsx("section", { className: cx("yg-storage-meter", className), "data-full": ratio >= 1 || undefined, "aria-labelledby": id, children: known ? (_jsxs(SDKMeter, { value: clamped, min: 0, max: capacity, "aria-valuetext": `${used} of ${capacity} ${unit} used`, children: [_jsxs("div", { className: "yg-storage-head", children: [_jsx(MeterLabel, { id: id, className: "yg-storage-heading", children: label }), _jsx(MeterValue, { className: "yg-storage-amount", children: () => (_jsxs(_Fragment, { children: [_jsx("strong", { className: "yg-storage-count", children: used }), _jsx("b", { children: unit }), _jsxs("span", { children: ["of ", capacity, " ", unit] })] })) })] }), bars.length > 1 ? (_jsx(MeterTrack, { className: "yg-storage-bar", "data-highlight": highlighted || undefined, children: bars.map(({ id: categoryId, fraction, tone }, idx) => (_jsx("span", { "data-tone": tone, "data-selected": categoryId === expanded || undefined, style: cssVars({ "--yg-storage-size": `${fraction * 100}%` }) }, categoryId ?? `rem-${idx}`))) })) : (_jsx(MeterTrack, { className: "yg-storage-bar", children: _jsx(MeterIndicator, { className: "yg-storage-indicator" }) })), breakdown.length > 0 && (_jsx("ul", { className: "yg-storage-categories", children: breakdown.map((category, index) => {
                        const opened = expanded === category.id;
                        const detailId = `${id}-category-${index}`;
                        return (_jsxs("li", { "data-open": opened || undefined, children: [_jsxs("button", { type: "button", onClick: () => setExpanded(opened ? null : category.id), "aria-expanded": category.detail ? opened : undefined, "aria-pressed": category.detail ? undefined : opened, "aria-controls": category.detail ? detailId : undefined, children: [_jsx("span", { className: "yg-storage-dot", "data-tone": index % 4, "aria-hidden": "true" }), _jsx("span", { children: category.label }), _jsxs("span", { className: "yg-storage-category-amount", children: [category.amount, " ", unit] })] }), category.detail && (_jsx("div", { className: "yg-storage-reveal", id: detailId, inert: !opened, children: _jsx("div", { children: _jsx("div", { className: "yg-storage-category-detail", children: category.detail }) }) }))] }, category.id));
                    }) }))] })) : (_jsxs(_Fragment, { children: [_jsx("strong", { id: id, className: "yg-storage-heading", children: label }), _jsx("span", { className: "yg-help", children: "Capacity unavailable" })] })) }));
}
export function Toast({ message, onDismiss, tone = "neutral", }) {
    return (_jsxs("div", { className: "yg-toast", "data-tone": tone !== "neutral" ? tone : undefined, children: [_jsx("span", { role: "status", children: message }), _jsx(IconButton, { label: "Dismiss notification", icon: "close", size: "compact", onClick: onDismiss })] }));
}
export function ToastViewport({ toaster, label = "Notifications", className, }) {
    return (_jsx(SDKToastRegion, { toaster: toaster, "aria-label": label, className: cx("yg-toast-viewport", className), children: () => (_jsxs(SDKToast, { className: "yg-toast yg-sdk-toast", children: [_jsxs("div", { className: "yg-toast-body", children: [_jsx(SDKToastTitle, { className: "yg-toast-title" }), _jsx(SDKToastDescription, { className: "yg-toast-desc" })] }), _jsx(SDKToastAction, { className: "yg-button", "data-emphasis": "soft", "data-control-size": "compact" }), _jsx(SDKToastClose, { className: "yg-button yg-icon-button", "data-emphasis": "quiet", "data-control-size": "compact", "aria-label": "Dismiss notification", children: _jsx(Icon, { name: "close", size: 14 }) })] })) }));
}

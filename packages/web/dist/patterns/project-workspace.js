"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { Button } from "../controls/actions.js";
import { Icon, Text } from "../foundation/foundation.js";
export const resourceLabels = {
    file: "File",
    page: "Page",
    image: "Image",
    media: "Media",
    link: "Link",
    app: "Connected app",
    output: "Saved output",
};
const resourceIcons = {
    file: "copy",
    page: "copy",
    image: "info",
    media: "info",
    link: "arrow",
    app: "menu",
    output: "check",
};
function RowBody({ label, describedBy, selected, onOpen, children, }) {
    if (!onOpen)
        return _jsx("div", { className: "yg-workspace-row-body", children: children });
    return (_jsx("button", { type: "button", className: "yg-workspace-row-body", "aria-label": label, "aria-describedby": describedBy, "aria-current": selected || undefined, onClick: onOpen, children: children }));
}
export function ResourceRow({ resource, selected = false, onOpen, onPinChange, }) {
    const kind = resourceLabels[resource.kind];
    const detailId = useId();
    return (_jsxs("li", { className: "yg-workspace-row yg-resource-row", "data-selected": selected, children: [_jsxs(RowBody, { label: `Open ${resource.title}, ${kind}`, describedBy: resource.detail ? detailId : undefined, selected: selected, onOpen: onOpen && (() => onOpen(resource.id)), children: [_jsx("span", { className: "yg-resource-kind", children: _jsx(Icon, { name: resourceIcons[resource.kind] }) }), _jsxs("span", { className: "yg-workspace-row-copy", children: [_jsx("span", { className: "yg-workspace-row-title", children: resource.title }), _jsxs(Text, { variant: "help", children: [kind, resource.detail && _jsxs("span", { id: detailId, children: [" \u00B7 ", resource.detail] })] })] })] }), onPinChange && (_jsxs(Button, { size: "compact", emphasis: "quiet", "aria-label": `Pin ${resource.title}`, "aria-pressed": Boolean(resource.pinned), onClick: () => onPinChange(resource.id, !resource.pinned), children: [resource.pinned && _jsx(Icon, { name: "check" }), "Pin"] }))] }));
}
export function ThreadRow({ thread, selected = false, onOpen, }) {
    const detailId = useId();
    const timeId = useId();
    const describedBy = [thread.preview && detailId, thread.updatedAt && timeId]
        .filter(Boolean)
        .join(" ");
    return (_jsx("li", { className: "yg-workspace-row yg-thread-row", "data-selected": selected, children: _jsxs(RowBody, { label: `Open ${thread.title}${thread.unread ? ", unread" : ""}`, describedBy: describedBy || undefined, selected: selected, onOpen: onOpen && (() => onOpen(thread.id)), children: [_jsxs("span", { className: "yg-workspace-row-copy", children: [_jsxs("span", { className: "yg-row-title-line", children: [_jsx("span", { className: "yg-workspace-row-title", children: thread.title }), thread.unread && _jsx("span", { className: "yg-signal-dot", role: "img", "aria-label": "Unread" })] }), thread.preview && (_jsx(Text, { id: detailId, variant: "help", children: thread.preview }))] }), thread.updatedAt && (_jsx("span", { className: "yg-thread-meta", children: _jsx("time", { id: timeId, dateTime: thread.updatedAt.dateTime, children: thread.updatedAt.label }) }))] }) }));
}

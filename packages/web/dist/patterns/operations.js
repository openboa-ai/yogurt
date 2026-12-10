"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { Button } from "../controls/actions.js";
import { Badge } from "../controls/feedback.js";
import { Icon, Text } from "../foundation/foundation.js";
const eventKinds = {
    task: { label: "Task", icon: "check" },
    handoff: { label: "Handoff", icon: "arrow" },
    artifact: { label: "Output", icon: "copy" },
    review: { label: "Review", icon: "info" },
    voice: { label: "Voice note", icon: "info" },
    routine: { label: "Routine", icon: "clock" },
};
const eventStates = {
    running: { label: "In progress", tone: "neutral" },
    ready: { label: "Ready", tone: "success" },
    waiting: { label: "Waiting", tone: "warning" },
    failed: { label: "Failed", tone: "danger" },
    done: { label: "Complete", tone: "neutral" },
};
export function WorkEvent({ event, onOpen, inlineMeta, actions, hideStateBadge = false, }) {
    const titleId = useId();
    const kind = eventKinds[event.kind];
    const state = !hideStateBadge && event.state ? eventStates[event.state] : undefined;
    const hasActions = Boolean(onOpen || actions);
    return (_jsxs("article", { className: "yg-work-event", "aria-labelledby": titleId, "data-state": event.state, children: [_jsx("span", { className: "yg-work-event-icon", children: _jsx(Icon, { name: kind.icon }) }), _jsxs("div", { className: "yg-work-event-content", children: [_jsxs("div", { className: "yg-operations-line", children: [_jsx(Text, { variant: "meta", children: kind.label }), event.time && (_jsxs(_Fragment, { children: [_jsx(Text, { variant: "meta", "aria-hidden": "true", children: "\u00B7" }), _jsx("time", { className: "yg-meta", dateTime: event.dateTime, children: event.time })] }))] }), _jsxs("div", { className: "yg-operations-title-line", children: [_jsx("strong", { id: titleId, children: event.title }), state && _jsx(Badge, { tone: state.tone, children: state.label }), inlineMeta] }), event.detail && _jsx(Text, { variant: "help", children: event.detail })] }), hasActions && (_jsxs("div", { className: "yg-operations-actions", children: [actions, onOpen && (_jsx(Button, { emphasis: "soft", size: "compact", "aria-label": `Open ${event.title}`, onClick: () => onOpen(event.id), children: "Open" }))] }))] }));
}
const routineStates = {
    scheduled: { label: "Scheduled", tone: "success" },
    paused: { label: "Paused", tone: "neutral" },
    running: { label: "Running", tone: "neutral" },
    failed: { label: "Needs attention", tone: "danger" },
};
export function RoutineRow({ routine, onInspect, onEdit, onRun, }) {
    const titleId = useId();
    const state = routineStates[routine.state];
    const hasActions = Boolean(onInspect || onEdit || onRun);
    return (_jsxs("article", { className: "yg-routine-row", "aria-labelledby": titleId, children: [_jsxs("div", { className: "yg-work-event-content", children: [_jsxs("div", { className: "yg-operations-title-line", children: [_jsx("strong", { id: titleId, children: routine.title }), _jsx(Badge, { tone: state.tone, children: state.label })] }), _jsx(Text, { variant: "help", children: routine.cadence }), (routine.nextRun || routine.lastRun) && (_jsxs("div", { className: "yg-operations-line", children: [routine.nextRun && _jsxs(Text, { variant: "meta", children: ["Next \u00B7 ", routine.nextRun] }), routine.nextRun && routine.lastRun && (_jsx(Text, { variant: "meta", "aria-hidden": "true", children: "\u00B7" })), routine.lastRun && _jsxs(Text, { variant: "meta", children: ["Last \u00B7 ", routine.lastRun] })] }))] }), hasActions && (_jsxs("div", { className: "yg-operations-actions", children: [onInspect && (_jsx(Button, { emphasis: "quiet", size: "compact", "aria-label": `Inspect ${routine.title}`, onClick: () => onInspect(routine.id), children: "Details" })), onEdit && (_jsx(Button, { emphasis: "quiet", size: "compact", "aria-label": `Edit ${routine.title}`, onClick: () => onEdit(routine.id), children: "Edit" })), onRun && (_jsx(Button, { emphasis: "soft", size: "compact", "aria-label": `Run ${routine.title}`, disabled: routine.canRun === false || routine.state === "running", onClick: () => onRun(routine.id), children: "Run now" }))] }))] }));
}

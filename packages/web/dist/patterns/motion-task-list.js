"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Icon } from "../foundation/foundation.js";
const stateName = {
    queued: "Queued",
    running: "Running",
    done: "Done",
    failed: "Failed",
};
function TaskLine({ task }) {
    const showState = task.state === "failed";
    return (_jsxs(_Fragment, { children: [_jsx("span", { className: "yg-task-marker", "aria-hidden": "true", children: task.state === "done" ? (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: _jsx("path", { pathLength: "1", d: "M5 12.5l4.2 4.2L19 7" }) })) : task.state === "failed" ? (_jsx(Icon, { name: "close" })) : null }), _jsx("span", { className: "yg-task-copy", children: _jsx("strong", { children: task.label }) }), _jsxs("span", { className: "yg-task-meta", children: [task.detail && !showState && _jsx("span", { className: "yg-task-note", children: task.detail }), _jsx("span", { className: showState ? "yg-task-state" : "yg-task-sr", children: stateName[task.state] })] })] }));
}
export function TaskList({ label, tasks }) {
    const complete = tasks.filter((task) => task.state === "done").length;
    const active = tasks.find((task) => task.state === "running")?.id;
    return (_jsxs("section", { className: "yg-task-list", "aria-label": label, children: [_jsxs("header", { children: [_jsx("strong", { children: label }), _jsxs("span", { role: "status", children: [_jsxs("span", { className: "yg-task-sr", children: [complete, " of ", tasks.length, " done"] }), _jsxs("span", { "aria-hidden": "true", children: [complete, "/", tasks.length] })] })] }), tasks.length === 0 && _jsx("p", { className: "yg-help", children: "No steps yet." }), _jsx("ol", { children: tasks.map((task) => (_jsx("li", { "data-state": task.state, "data-active": active === task.id || undefined, children: task.steps?.length ? (_jsxs("details", { open: true, children: [_jsx("summary", { className: "yg-task-line", children: _jsx(TaskLine, { task: task }) }), _jsx("ol", { className: "yg-task-children", children: task.steps.map((step) => (_jsx("li", { "data-state": step.state, className: "yg-task-line", children: _jsx(TaskLine, { task: step }) }, step.id))) })] })) : (_jsx("div", { className: "yg-task-line", children: _jsx(TaskLine, { task: task }) })) }, task.id))) })] }));
}

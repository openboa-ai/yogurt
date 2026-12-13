"use client";
import {
  DetailInk
} from "./chunk-ZA7D3BLY.js";
import {
  KineticGlyph
} from "./chunk-LAKTQNVT.js";
import {
  Icon
} from "./chunk-BT72AIN7.js";

// packages/web/src/patterns/motion-task-list.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var stateName = {
  queued: "Queued",
  running: "Running",
  done: "Done",
  failed: "Failed"
};
function TaskLine({ task }) {
  const showState = task.state === "failed";
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "yg-task-marker", "aria-hidden": "true", children: task.state === "done" ? /* @__PURE__ */ jsx("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { pathLength: "1", d: "M5 12.5l4.2 4.2L19 7" }) }) : task.state === "running" ? /* @__PURE__ */ jsx(KineticGlyph, { variant: "asterisk", className: "yg-spinner" }) : task.state === "failed" ? /* @__PURE__ */ jsx(Icon, { name: "close" }) : null }),
    /* @__PURE__ */ jsx("span", { className: "yg-task-copy", children: /* @__PURE__ */ jsx("strong", { children: task.label }) }),
    /* @__PURE__ */ jsxs("span", { className: "yg-task-meta", children: [
      task.detail && !showState && /* @__PURE__ */ jsx("span", { className: "yg-task-note", children: task.detail }),
      /* @__PURE__ */ jsx("span", { className: showState ? "yg-task-state" : "yg-sr-only", children: stateName[task.state] })
    ] })
  ] });
}
function TaskList({ label, tasks }) {
  const complete = tasks.filter((task) => task.state === "done").length;
  const active = tasks.find((task) => task.state === "running")?.id;
  return /* @__PURE__ */ jsxs("section", { className: "yg-task-list", "aria-label": label, children: [
    /* @__PURE__ */ jsxs("header", { children: [
      /* @__PURE__ */ jsx("strong", { children: label }),
      /* @__PURE__ */ jsxs("span", { role: "status", children: [
        /* @__PURE__ */ jsxs("span", { className: "yg-sr-only", children: [
          complete,
          " of ",
          tasks.length,
          " done"
        ] }),
        /* @__PURE__ */ jsxs("span", { "aria-hidden": "true", children: [
          complete,
          "/",
          tasks.length
        ] })
      ] })
    ] }),
    tasks.length === 0 && /* @__PURE__ */ jsx("p", { className: "yg-help", children: "No steps yet." }),
    /* @__PURE__ */ jsx("ol", { children: tasks.map((task) => /* @__PURE__ */ jsx("li", { "data-state": task.state, "data-active": active === task.id || void 0, children: task.steps?.length ? /* @__PURE__ */ jsx(
      DetailInk,
      {
        open: true,
        reveal: task.state !== "failed" && task.steps.every((step) => step.state !== "failed"),
        summary: /* @__PURE__ */ jsx("summary", { className: "yg-task-line", children: /* @__PURE__ */ jsx(TaskLine, { task }) }),
        children: /* @__PURE__ */ jsx("ol", { className: "yg-task-children", children: task.steps.map((step) => /* @__PURE__ */ jsx("li", { "data-state": step.state, className: "yg-task-line", children: /* @__PURE__ */ jsx(TaskLine, { task: step }) }, step.id)) })
      }
    ) : /* @__PURE__ */ jsx("div", { className: "yg-task-line", children: /* @__PURE__ */ jsx(TaskLine, { task }) }) }, task.id)) })
  ] });
}

export {
  TaskList
};

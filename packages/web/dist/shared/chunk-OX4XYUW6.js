"use client";
import {
  ProvenanceBadge
} from "./chunk-HBCCR72T.js";
import {
  DetailInk
} from "./chunk-SWL7QYJV.js";
import {
  HonestRealityTray
} from "./chunk-MM7NNP2N.js";
import {
  Badge
} from "./chunk-MZQC5WQX.js";
import {
  KineticGlyph
} from "./chunk-HWSDHSF2.js";
import {
  InkArrival
} from "./chunk-XQIFJIKJ.js";
import {
  Heading,
  Icon,
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/patterns/execution-timeline.tsx
import { useId } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var STEP_GLYPH = {
  queued: { glyph: "dot", tone: "neutral", label: "Queued" },
  running: { glyph: "asterisk", tone: "brand", label: "Running" },
  done: { glyph: "equals", tone: "neutral", label: "Done" },
  failed: { glyph: "cross", tone: "danger", label: "Failed" },
  cancelled: { glyph: "minus", tone: "warning", label: "Cancelled" },
  flagged: { glyph: "asterisk", tone: "warning", label: "Flagged" },
  unknown: { glyph: "minus", tone: "neutral", label: "Unreported" }
};
function hasToolStepDetail(step) {
  return Boolean(
    step.args || step.stdout || step.stderr || step.detail != null || step.source || step.artifacts && step.artifacts.length > 0
  );
}
function revealStep(step) {
  if (step.state === "failed" || step.stderr || step.exitCode) return false;
  return step.detail == null || typeof step.detail === "string";
}
function ToolStep({
  step,
  defaultOpen = false,
  onOpenArtifact,
  className
}) {
  const meta = STEP_GLYPH[step.state];
  const hasDetail = hasToolStepDetail(step);
  const exitFailed = step.exitCode !== void 0 && step.exitCode !== 0;
  const summaryBody = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "yg-tool-step-glyph", "aria-hidden": "true", children: /* @__PURE__ */ jsx(KineticGlyph, { variant: meta.glyph, size: 12, tone: meta.tone }) }),
    /* @__PURE__ */ jsxs("span", { className: "yg-tool-step-copy", children: [
      /* @__PURE__ */ jsx("strong", { className: "yg-tool-step-title", children: step.title }),
      step.tool && /* @__PURE__ */ jsx("span", { className: "yg-tool-step-tool", children: step.tool })
    ] }),
    /* @__PURE__ */ jsxs("span", { className: "yg-tool-step-meta", children: [
      step.exitCode !== void 0 && /* @__PURE__ */ jsx(Badge, { tone: exitFailed ? "danger" : "neutral", children: `exit ${step.exitCode}` }),
      step.duration && /* @__PURE__ */ jsx("span", { className: "yg-tool-step-duration", children: step.duration }),
      /* @__PURE__ */ jsx("span", { className: "yg-sr-only", children: meta.label }),
      hasDetail && /* @__PURE__ */ jsx(Icon, { name: "down", size: 14, className: "yg-tool-step-chevron" })
    ] })
  ] });
  if (!hasDetail) {
    return /* @__PURE__ */ jsx("div", { className: cx("yg-tool-step yg-tool-step-static", className), "data-state": step.state, children: summaryBody });
  }
  return /* @__PURE__ */ jsxs(
    DetailInk,
    {
      className: cx("yg-tool-step", className),
      "data-state": step.state,
      open: defaultOpen || void 0,
      summary: /* @__PURE__ */ jsx("summary", { className: "yg-tool-step-summary", children: summaryBody }),
      bodyClassName: "yg-tool-step-body",
      reveal: revealStep(step),
      children: [
        step.args && /* @__PURE__ */ jsxs("div", { className: "yg-tool-step-block", children: [
          /* @__PURE__ */ jsx("span", { className: "yg-tool-step-kicker", children: "Args" }),
          /* @__PURE__ */ jsx("pre", { className: "yg-tool-step-pre", children: step.args })
        ] }),
        step.stdout && /* @__PURE__ */ jsxs("div", { className: "yg-tool-step-block", children: [
          /* @__PURE__ */ jsx("span", { className: "yg-tool-step-kicker", children: "Output" }),
          /* @__PURE__ */ jsx("pre", { className: "yg-tool-step-pre", children: step.stdout })
        ] }),
        step.stderr && /* @__PURE__ */ jsxs("div", { className: "yg-tool-step-block", "data-tone": "danger", children: [
          /* @__PURE__ */ jsx("span", { className: "yg-tool-step-kicker", children: "Stderr" }),
          /* @__PURE__ */ jsx("pre", { className: "yg-tool-step-pre", children: step.stderr })
        ] }),
        step.detail != null && /* @__PURE__ */ jsx("div", { className: "yg-tool-step-block", children: step.detail }),
        step.artifacts && step.artifacts.length > 0 && /* @__PURE__ */ jsx("div", { className: "yg-tool-step-artifacts", children: step.artifacts.map((art) => /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            className: "yg-tool-artifact-chip",
            disabled: !onOpenArtifact,
            onClick: () => onOpenArtifact?.(art.id),
            children: [
              /* @__PURE__ */ jsx(Icon, { name: "file", size: 14 }),
              /* @__PURE__ */ jsx("span", { children: art.label }),
              art.kind && /* @__PURE__ */ jsx("span", { className: "yg-meta", children: art.kind })
            ]
          },
          art.id
        )) }),
        step.source && /* @__PURE__ */ jsx(ProvenanceBadge, { source: step.source, asOf: step.asOf })
      ]
    }
  );
}
function ExecutionTimeline({
  label = "Execution timeline",
  steps,
  streamState = "complete",
  unavailableReason,
  realityTitle,
  realityTone,
  onRetryStream,
  onOpenArtifact,
  className
}) {
  const headingId = useId();
  const completed = steps.filter((step) => step.state === "done").length;
  const failed = steps.filter((step) => step.state === "failed").length;
  const flagged = steps.filter((step) => step.state === "flagged").length;
  const unreported = steps.filter((step) => step.state === "unknown").length;
  const countParts = [`${completed}/${steps.length} done`];
  if (failed > 0) countParts.push(`${failed} failed`);
  if (flagged > 0) countParts.push(`${flagged} flagged`);
  if (unreported > 0) countParts.push(`${unreported} unreported`);
  const counts = countParts.join(" \xB7 ");
  const showRealityTray = streamState === "disconnected" || streamState === "unavailable" || streamState === "halted";
  const defaultTitle = streamState === "disconnected" ? "Telemetry stream disconnected" : streamState === "halted" ? "Execution halted" : "Run unavailable";
  const defaultTone = streamState === "disconnected" ? "stale" : streamState === "halted" ? "breach" : "unavailable";
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cx("yg-execution-timeline", className),
      "aria-labelledby": headingId,
      "data-stream": streamState,
      children: [
        /* @__PURE__ */ jsxs("header", { className: "yg-execution-timeline-head", children: [
          /* @__PURE__ */ jsx(Heading, { id: headingId, level: 3, children: label }),
          /* @__PURE__ */ jsx(
            InkArrival,
            {
              inline: true,
              active: true,
              skipInitial: true,
              triggerKey: counts,
              className: "yg-execution-timeline-counts",
              children: counts
            }
          )
        ] }),
        /* @__PURE__ */ jsx("ol", { className: "yg-execution-timeline-list", children: steps.map((step) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
          ToolStep,
          {
            step,
            defaultOpen: step.state === "failed",
            onOpenArtifact
          }
        ) }, step.id)) }),
        showRealityTray && /* @__PURE__ */ jsx("div", { className: "yg-execution-timeline-reality", children: /* @__PURE__ */ jsx(
          HonestRealityTray,
          {
            title: realityTitle ?? defaultTitle,
            reason: unavailableReason ?? "Live execution events paused. Displayed steps reflect the last confirmed checkpoint.",
            tone: realityTone ?? defaultTone,
            onRetry: onRetryStream
          }
        ) })
      ]
    }
  );
}

export {
  ToolStep,
  ExecutionTimeline
};

"use client";
import {
  DetailInk
} from "./chunk-OGHXKBS6.js";
import {
  formatNumber
} from "./chunk-ZPAPWPNG.js";
import {
  Receipt
} from "./chunk-D4GP6LV6.js";
import {
  FreeCultureTray,
  HonestRealityTray
} from "./chunk-2EWBBVQ6.js";
import {
  HoldButton
} from "./chunk-LM3HMK4D.js";
import {
  Badge
} from "./chunk-NTM2GTW2.js";
import {
  Button,
  IconButton
} from "./chunk-UNXMTVH5.js";
import {
  BinaryGate,
  CalibratedVernier,
  GuardbandTray,
  KineticGlyph
} from "./chunk-OTYHR5EF.js";
import {
  InkArrival
} from "./chunk-YOLIKX52.js";
import {
  Heading,
  Icon,
  Stack,
  cx
} from "./chunk-JCDICPP3.js";

// packages/web/src/patterns/agent-native.tsx
import { PopoverContent, PopoverTrigger, Popover as SDKPopover } from "@ui-sdk/react/popover";
import { useId, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var PROVENANCE_META = {
  verified: { glyph: "equals", tone: "neutral", label: "Verified" },
  unverified: { glyph: "dot", tone: "neutral", label: "Unverified" },
  stale: { glyph: "minus", tone: "warning", label: "Stale" },
  unavailable: { glyph: "cross", tone: "danger", label: "Unavailable" }
};
function ProvenanceBadge({
  source,
  asOf,
  timeLabel,
  revision,
  status = "verified",
  onInspect,
  className
}) {
  const meta = PROVENANCE_META[status];
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(KineticGlyph, { variant: meta.glyph, size: 10, tone: meta.tone }),
    /* @__PURE__ */ jsx("span", { className: "yg-provenance-source", children: source }),
    revision && /* @__PURE__ */ jsxs("span", { className: "yg-provenance-rev", children: [
      "\xB7 ",
      revision
    ] }),
    asOf && /* @__PURE__ */ jsxs("time", { className: "yg-provenance-time", dateTime: asOf, children: [
      "\xB7 ",
      timeLabel ?? asOf
    ] }),
    status !== "verified" && /* @__PURE__ */ jsxs("span", { className: "yg-provenance-state", children: [
      "\xB7 ",
      meta.label
    ] })
  ] });
  if (onInspect) {
    return /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: cx("yg-provenance-badge yg-provenance-interactive", className),
        "data-status": status,
        onClick: onInspect,
        children: content
      }
    );
  }
  return /* @__PURE__ */ jsx("span", { className: cx("yg-provenance-badge", className), "data-status": status, children: content });
}
function countFleetRuns(runs) {
  const blocked = runs.filter((run) => run.state === "blocked").length;
  const waiting = runs.filter(
    (run) => run.state !== "blocked" && (run.state === "waiting" || Boolean(run.needsAction))
  ).length;
  const running = runs.filter((run) => run.state === "working" || run.state === "thinking").length;
  return { running, waiting, blocked };
}
function resolveFleetToneAndGlyph(hasDanger, hasWarning, running) {
  if (hasDanger) return { tone: "danger", glyph: "cross" };
  if (hasWarning) return { tone: "warning", glyph: "asterisk" };
  return { tone: "neutral", glyph: running > 0 ? "dot" : "equals" };
}
function summarizeFleet(runs, budgetBreached) {
  const { running, waiting, blocked } = countFleetRuns(runs);
  const hasDanger = blocked > 0 || budgetBreached;
  const hasWarning = !hasDanger && waiting > 0;
  const { tone, glyph } = resolveFleetToneAndGlyph(hasDanger, hasWarning, running);
  const parts = [
    blocked > 0 ? `${blocked} blocked` : null,
    waiting > 0 ? `${waiting} waiting` : null,
    budgetBreached ? "budget cap" : null
  ].filter((item) => item !== null);
  const headline = parts.length > 0 ? parts.join(" \xB7 ") : running > 0 ? `${running} running` : `${runs.length} quiet`;
  return { running, waiting, blocked, tone, headline, glyph };
}
function FleetStrip({
  label = "Fleet",
  runs,
  budgetBreached = false,
  budgetSummary,
  selectedRunId,
  onSelectRun,
  footer,
  open,
  defaultOpen,
  onOpenChange,
  className
}) {
  const stats = summarizeFleet(runs, budgetBreached);
  const cultures = runs.map((run) => ({
    id: run.id,
    seed: run.agentId,
    form: run.form,
    pigment: run.pigment,
    state: run.state,
    roleLabel: run.roleLabel,
    summary: run.summary
  }));
  const attentionRuns = runs.filter(
    (run) => run.state === "blocked" || run.state === "waiting" || run.needsAction
  );
  const visibleRuns = attentionRuns.length > 0 ? attentionRuns : runs;
  return /* @__PURE__ */ jsxs(SDKPopover, { open, defaultOpen, onOpenChange: (next) => onOpenChange?.(next), children: [
    /* @__PURE__ */ jsxs(
      PopoverTrigger,
      {
        className: cx("yg-fleet-strip-trigger", className),
        "data-tone": stats.tone !== "neutral" ? stats.tone : void 0,
        "aria-label": `${label}: ${stats.headline}`,
        children: [
          /* @__PURE__ */ jsx(
            KineticGlyph,
            {
              variant: stats.glyph,
              size: 11,
              tone: stats.tone === "neutral" ? "neutral" : stats.tone
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "yg-fleet-strip-label", children: label }),
          /* @__PURE__ */ jsx(
            InkArrival,
            {
              inline: true,
              active: true,
              skipInitial: true,
              triggerKey: stats.headline,
              className: "yg-fleet-strip-summary",
              children: stats.headline
            }
          ),
          budgetSummary && /* @__PURE__ */ jsx("span", { className: "yg-fleet-strip-budget", children: budgetSummary }),
          /* @__PURE__ */ jsx(Icon, { name: "down", size: 14, className: "yg-island-chevron" })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      PopoverContent,
      {
        side: "bottom",
        align: "end",
        sideOffset: 8,
        collisionPadding: 8,
        className: "yg-popover yg-fleet-strip-panel",
        "aria-label": `${label} status`,
        render: (props, state) => /* @__PURE__ */ jsx(
          "div",
          {
            ...props,
            role: "dialog",
            "aria-label": `${label} status`,
            "aria-hidden": !state.open || void 0,
            inert: !state.open
          }
        ),
        children: ({ open: open2 }) => /* @__PURE__ */ jsx(InkArrival, { active: open2, children: /* @__PURE__ */ jsxs(Stack, { gap: 12, children: [
          cultures.length > 0 && /* @__PURE__ */ jsx(
            FreeCultureTray,
            {
              label: `${label} living cultures`,
              cultures,
              selectedId: selectedRunId ?? visibleRuns[0]?.id,
              onSelect: onSelectRun,
              avatarSize: 38,
              showLabels: true
            }
          ),
          /* @__PURE__ */ jsx("ul", { className: "yg-fleet-run-list", "aria-label": `${label} runs`, children: visibleRuns.map((run) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              className: "yg-fleet-run-item",
              "aria-current": run.id === selectedRunId ? "true" : void 0,
              "data-state": run.state,
              onClick: () => onSelectRun?.(run.id),
              children: [
                /* @__PURE__ */ jsxs("span", { className: "yg-fleet-run-head", children: [
                  /* @__PURE__ */ jsx("strong", { children: run.name }),
                  run.elapsed && /* @__PURE__ */ jsx("span", { className: "yg-meta", children: run.elapsed })
                ] }),
                /* @__PURE__ */ jsx("span", { className: "yg-fleet-run-summary", children: run.summary })
              ]
            }
          ) }, run.id)) }),
          footer
        ] }) })
      }
    )
  ] });
}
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
function isTokenCount(tokens) {
  return tokens !== void 0 && Number.isSafeInteger(tokens) && tokens >= 0;
}
function formatTokenWeight(tokens, compact = true) {
  if (!isTokenCount(tokens)) return "\u2014";
  if (compact && tokens >= 1e3 && tokens % 100 === 0) return `${(tokens / 1e3).toFixed(1)}k`;
  return formatNumber(tokens, { locale: "en-US" });
}
function summarizeScopeWeight(items, maxTokens) {
  let knownTokens = 0;
  let knownCount = 0;
  for (const item of items) {
    if (isTokenCount(item.tokens)) {
      knownTokens += item.tokens;
      knownCount += 1;
    }
  }
  const missingCount = items.length - knownCount;
  const partial = items.length > 0 && missingCount > 0;
  const hasLimit = isTokenCount(maxTokens);
  const overBudget = hasLimit && knownTokens > maxTokens;
  const compact = !hasLimit || knownTokens % 100 === 0 && maxTokens % 100 === 0;
  const budgetTail = hasLimit ? ` / ${formatTokenWeight(maxTokens, compact)} tok` : " tok";
  let text = null;
  if (knownCount > 0) {
    const weight = formatTokenWeight(knownTokens, compact);
    text = partial ? `${weight}+${budgetTail} \xB7 partial` : `${weight}${budgetTail}`;
  } else if (items.length > 0 && hasLimit) {
    text = `Weight unavailable${budgetTail}`;
  }
  return { text, overBudget, partial };
}
function ContextScopeBar({
  label = "Context scope",
  items,
  maxTokens,
  onInspect,
  onRemove,
  onAdd,
  className
}) {
  const weight = summarizeScopeWeight(items, maxTokens);
  return /* @__PURE__ */ jsxs("section", { className: cx("yg-context-scope-bar", className), "aria-label": label, children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-context-scope-head", children: [
      /* @__PURE__ */ jsx("span", { className: "yg-context-scope-label", children: label }),
      weight.text && /* @__PURE__ */ jsx(
        "span",
        {
          className: "yg-context-scope-weight",
          "data-over": weight.overBudget || void 0,
          "data-partial": weight.partial || void 0,
          children: weight.text
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("ul", { className: "yg-context-scope-list", children: [
      items.map((item) => /* @__PURE__ */ jsxs(
        "li",
        {
          className: "yg-context-scope-chip",
          "data-stale": item.stale || void 0,
          "data-kind": item.kind,
          children: [
            onInspect ? /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                className: "yg-context-scope-trigger",
                onClick: () => onInspect(item.id),
                children: [
                  /* @__PURE__ */ jsx("span", { className: "yg-context-scope-name", children: item.label }),
                  item.tokens !== void 0 && /* @__PURE__ */ jsx("span", { className: "yg-context-scope-tok", children: formatTokenWeight(item.tokens) }),
                  item.stale && /* @__PURE__ */ jsx("span", { className: "yg-context-scope-stale", children: "Stale" })
                ]
              }
            ) : /* @__PURE__ */ jsxs("span", { className: "yg-context-scope-static", children: [
              /* @__PURE__ */ jsx("span", { className: "yg-context-scope-name", children: item.label }),
              item.tokens !== void 0 && /* @__PURE__ */ jsx("span", { className: "yg-context-scope-tok", children: formatTokenWeight(item.tokens) }),
              item.stale && /* @__PURE__ */ jsx("span", { className: "yg-context-scope-stale", children: "Stale" })
            ] }),
            onRemove && item.removable !== false && /* @__PURE__ */ jsx(
              IconButton,
              {
                icon: "close",
                size: "compact",
                emphasis: "quiet",
                label: `Remove ${item.label}`,
                className: "yg-context-scope-remove",
                onClick: () => onRemove(item.id)
              }
            )
          ]
        },
        item.id
      )),
      onAdd && /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Button, { emphasis: "quiet", size: "compact", onClick: onAdd, children: [
        /* @__PURE__ */ jsx(Icon, { name: "plus", size: 14 }),
        "Add scope"
      ] }) })
    ] })
  ] });
}
function resolveGuardbandVernier(used, limit, max, step) {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const validRange = Number.isFinite(max) && max > 0 && limit >= 0 && limit <= max;
  if (!Number.isFinite(used) || !validRange) {
    return { safeStep, min: 0, max: validRange ? max : limit, minCeiling: 0, disabled: true };
  }
  const minCeiling = Math.max(safeStep, Math.ceil(Math.max(0, used) / safeStep) * safeStep);
  return {
    safeStep,
    min: Math.min(limit, minCeiling),
    max,
    minCeiling,
    disabled: minCeiling > max
  };
}
function BudgetGuardband({
  label = "Autonomous budget",
  used,
  limit,
  max,
  unit = "k tok",
  step = 10,
  detail,
  autoContinue = false,
  onLimitChange,
  onAutoContinueChange,
  className
}) {
  const vernier = resolveGuardbandVernier(used, limit, max, step);
  return /* @__PURE__ */ jsxs("section", { className: cx("yg-budget-guardband", className), "aria-label": label, children: [
    /* @__PURE__ */ jsx(
      GuardbandTray,
      {
        label,
        value: used,
        limit,
        max,
        unit,
        detail
      }
    ),
    onLimitChange && Number.isFinite(limit) && limit >= 0 && /* @__PURE__ */ jsx(
      CalibratedVernier,
      {
        label: `${label} ceiling`,
        value: limit,
        min: vernier.min,
        max: vernier.max,
        step: vernier.safeStep,
        unit,
        disabled: vernier.disabled,
        onValueChange: (next) => onLimitChange(Math.max(next, vernier.minCeiling))
      }
    ),
    onAutoContinueChange && /* @__PURE__ */ jsx("div", { className: "yg-budget-guardband-gate", children: /* @__PURE__ */ jsx(
      BinaryGate,
      {
        label: "Autonomous continuation",
        description: "Pause and request approval if usage crosses the guardband ceiling.",
        checked: autoContinue,
        onCheckedChange: onAutoContinueChange
      }
    ) })
  ] });
}
var RISK_COPY = {
  "tier-1": { label: "Tier 1 \xB7 Low risk", tone: "neutral" },
  "tier-2": { label: "Tier 2 \xB7 Review", tone: "warning" },
  "tier-3": { label: "Tier 3 \xB7 High risk", tone: "danger" }
};
function ApprovalFolioActions({
  requiresHold,
  riskTier,
  confirmLabel,
  rejectLabel,
  blocked,
  busy,
  onReject,
  onCommit
}) {
  return /* @__PURE__ */ jsxs("footer", { className: "yg-approval-folio-actions", children: [
    onReject && /* @__PURE__ */ jsx(Button, { emphasis: "quiet", disabled: blocked, onClick: onReject, children: rejectLabel }),
    requiresHold ? /* @__PURE__ */ jsx(
      HoldButton,
      {
        label: confirmLabel,
        holdingLabel: "Keep holding to commit",
        pendingLabel: "Committing\u2026",
        doneLabel: "Approved",
        variant: "bayer",
        tone: riskTier === "tier-3" ? "danger" : "brand",
        disabled: blocked,
        onConfirm: onCommit
      }
    ) : /* @__PURE__ */ jsx(
      Button,
      {
        tone: "brand",
        pending: busy,
        disabled: blocked,
        onClick: () => {
          void onCommit();
        },
        children: confirmLabel
      }
    )
  ] });
}
function ApprovalFolioHeader({
  headingId,
  risk,
  reversibility,
  source,
  asOf,
  revision,
  stale,
  title,
  consequence
}) {
  return /* @__PURE__ */ jsx("header", { className: "yg-approval-folio-head", children: /* @__PURE__ */ jsxs("div", { className: "yg-approval-folio-title", children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-approval-folio-tags", children: [
      /* @__PURE__ */ jsx(Badge, { tone: risk.tone, children: risk.label }),
      /* @__PURE__ */ jsx(Badge, { tone: reversibility === "irreversible" ? "warning" : "neutral", children: reversibility === "irreversible" ? "Irreversible" : "Reversible" }),
      /* @__PURE__ */ jsx(
        ProvenanceBadge,
        {
          source,
          asOf,
          revision: `rev ${revision}`,
          status: stale ? "stale" : "verified"
        }
      )
    ] }),
    /* @__PURE__ */ jsx(Heading, { id: headingId, level: 3, children: title }),
    /* @__PURE__ */ jsx("p", { className: "yg-help", children: consequence })
  ] }) });
}
function formatApprovalError(error) {
  return error instanceof Error && error.message.trim() ? error.message : "Approval failed. Review state and retry.";
}
function addOutstandingKey(keys, key) {
  const next = new Set(keys);
  next.add(key);
  return next;
}
function removeOutstandingKey(keys, key) {
  if (!keys.has(key)) return keys;
  const next = new Set(keys);
  next.delete(key);
  return next;
}
function ApprovalFolio({
  id,
  revision,
  title,
  consequence,
  reversibility,
  riskTier = reversibility === "irreversible" ? "tier-3" : "tier-2",
  source,
  asOf,
  confirmLabel = reversibility === "irreversible" ? "Hold to approve" : "Approve",
  rejectLabel = "Reject",
  stale = false,
  pending = false,
  receipt = null,
  onApprove,
  onReject,
  onLookupReceipt,
  children,
  className
}) {
  const headingId = useId();
  const [submittingKeys, setSubmittingKeys] = useState(() => /* @__PURE__ */ new Set());
  const submittingKeysRef = useRef(/* @__PURE__ */ new Set());
  const [commitError, setCommitError] = useState(null);
  const commitmentKey = `${id}:${revision}`;
  const activeKeyRef = useRef(commitmentKey);
  activeKeyRef.current = commitmentKey;
  const visibleCommitError = commitError?.key === commitmentKey ? commitError.message : null;
  const risk = RISK_COPY[riskTier];
  const requiresHold = reversibility === "irreversible" || riskTier === "tier-3";
  const busy = pending || submittingKeys.has(commitmentKey);
  const blocked = stale || busy;
  async function handleCommit() {
    if (blocked) return;
    const targetId = id;
    const targetRevision = revision;
    const targetKey = `${targetId}:${targetRevision}`;
    if (submittingKeysRef.current.has(targetKey)) return;
    submittingKeysRef.current.add(targetKey);
    setCommitError(null);
    setSubmittingKeys((current) => addOutstandingKey(current, targetKey));
    try {
      await onApprove({ id: targetId, revision: targetRevision });
    } catch (error) {
      if (requiresHold) throw error;
      if (activeKeyRef.current === targetKey) {
        setCommitError({ key: targetKey, message: formatApprovalError(error) });
      }
    } finally {
      submittingKeysRef.current.delete(targetKey);
      setSubmittingKeys((current) => removeOutstandingKey(current, targetKey));
    }
  }
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cx("yg-approval-folio", className),
      "aria-labelledby": headingId,
      "data-reversibility": reversibility,
      "data-stale": stale || void 0,
      children: [
        /* @__PURE__ */ jsx(
          ApprovalFolioHeader,
          {
            headingId,
            risk,
            reversibility,
            source,
            asOf,
            revision,
            stale,
            title,
            consequence
          }
        ),
        children && /* @__PURE__ */ jsx("div", { className: "yg-approval-folio-preview", children }),
        stale && /* @__PURE__ */ jsx(
          HonestRealityTray,
          {
            title: "Revision superseded",
            reason: `Revision ${revision} changed while open. Reload the latest diff before committing.`,
            tone: "stale"
          }
        ),
        visibleCommitError && !receipt && /* @__PURE__ */ jsx("p", { className: "yg-error", role: "alert", children: visibleCommitError }),
        receipt ? /* @__PURE__ */ jsx(Receipt, { record: receipt, onLookup: onLookupReceipt, pending }) : /* @__PURE__ */ jsx(
          ApprovalFolioActions,
          {
            requiresHold,
            riskTier,
            confirmLabel,
            rejectLabel,
            blocked,
            busy,
            onReject: onReject ? () => onReject({ id, revision }) : void 0,
            onCommit: handleCommit
          },
          commitmentKey
        )
      ]
    }
  );
}

export {
  ProvenanceBadge,
  FleetStrip,
  ToolStep,
  ExecutionTimeline,
  ContextScopeBar,
  BudgetGuardband,
  ApprovalFolio
};

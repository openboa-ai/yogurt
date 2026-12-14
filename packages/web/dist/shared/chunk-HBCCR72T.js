"use client";
import {
  CalibratedVernier
} from "./chunk-MQW6KZU6.js";
import {
  GuardbandTray
} from "./chunk-2OHKLEVS.js";
import {
  formatNumber
} from "./chunk-ZPAPWPNG.js";
import {
  FreeCultureTray
} from "./chunk-MM7NNP2N.js";
import {
  BinaryGate
} from "./chunk-AYP65PV3.js";
import {
  Button,
  IconButton
} from "./chunk-OUHUHBEN.js";
import {
  KineticGlyph
} from "./chunk-HWSDHSF2.js";
import {
  InkArrival
} from "./chunk-XQIFJIKJ.js";
import {
  Icon,
  Stack,
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/patterns/agent-native.tsx
import { PopoverContent, PopoverTrigger, Popover as SDKPopover } from "@ui-sdk/react/popover";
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
function countStepDecimals(num) {
  const text = num.toString().toLowerCase();
  if (text.includes("e-")) {
    const [mantissa = "", expPart = "0"] = text.split("e-");
    const frac = mantissa.includes(".") ? mantissa.split(".")[1]?.length ?? 0 : 0;
    return Math.min(15, frac + Number.parseInt(expPart, 10));
  }
  return text.includes(".") ? Math.min(15, text.split(".")[1]?.length ?? 0) : 0;
}
function resolveGuardbandVernier(used, limit, max, step) {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const validRange = Number.isFinite(max) && max > 0 && limit >= 0 && limit <= max;
  if (!Number.isFinite(used) || !validRange) {
    return { safeStep, min: 0, max: validRange ? max : limit, minCeiling: 0, disabled: true };
  }
  const decimals = countStepDecimals(safeStep);
  const rawSteps = Math.max(0, used) / safeStep;
  const minCeiling = Number(
    Math.max(safeStep, Math.ceil(rawSteps - 1e-12) * safeStep).toFixed(decimals)
  );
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
        onValueChange: (next) => {
          const clamped = Math.max(next, vernier.minCeiling);
          if (clamped !== limit) onLimitChange(clamped);
        }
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

export {
  ProvenanceBadge,
  FleetStrip,
  ContextScopeBar,
  BudgetGuardband
};

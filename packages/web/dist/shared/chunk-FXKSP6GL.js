"use client";
import {
  LivingCultureAvatar
} from "./chunk-OXHF7CW6.js";
import {
  CausalShutter
} from "./chunk-JAJBIXY2.js";
import {
  Button
} from "./chunk-SSX5QLDC.js";
import {
  KineticGlyph
} from "./chunk-6R4POBZO.js";
import {
  InkArrival
} from "./chunk-BNSQ6DY6.js";
import {
  cx,
  isNodeRtl
} from "./chunk-4SVEAWXY.js";

// packages/web/src/patterns/atelier-instruments.tsx
import { useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var CULTURE_STATE_COPY = {
  ready: "Ready",
  thinking: "Thinking",
  working: "Working",
  waiting: "Waiting",
  blocked: "Blocked",
  done: "Verified"
};
function resolveListboxKeyIndex(key, index, length, rtl) {
  if (length <= 0) return null;
  const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
  const prevKey = rtl ? "ArrowRight" : "ArrowLeft";
  if (key === nextKey || key === "ArrowDown") return (index + 1) % length;
  if (key === prevKey || key === "ArrowUp") return (index - 1 + length) % length;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
}
function FreeCultureTray({
  label,
  cultures,
  selectedId,
  onSelect,
  externalGaze = null,
  variant = "tray",
  showLabels = false,
  animated = true,
  avatarSize = 48,
  className
}) {
  const itemRefs = useRef([]);
  const activeCulture = cultures.find((item) => item.id === selectedId) ?? cultures[0];
  const activeId = activeCulture?.id;
  function handleKeyDown(event, index) {
    const nextIndex = resolveListboxKeyIndex(
      event.key,
      index,
      cultures.length,
      isNodeRtl(event.currentTarget)
    );
    if (nextIndex === null) return;
    event.preventDefault();
    const target = cultures[nextIndex];
    if (!target) return;
    onSelect?.(target.id);
    itemRefs.current[nextIndex]?.focus();
  }
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-culture-tray", className), "data-variant": variant, children: [
    /* @__PURE__ */ jsx("div", { className: "yg-culture-tray-stage", role: "listbox", "aria-label": label, children: cultures.map((culture, index) => {
      const selected = culture.id === activeId;
      const stateText = CULTURE_STATE_COPY[culture.state];
      return /* @__PURE__ */ jsxs(
        "button",
        {
          ref: (node) => {
            itemRefs.current[index] = node;
          },
          type: "button",
          role: "option",
          className: "yg-culture-slot",
          "aria-label": `${culture.roleLabel} \u2014 ${stateText}`,
          "aria-selected": selected,
          tabIndex: selected ? 0 : -1,
          "data-selected": selected || void 0,
          "data-state": culture.state,
          onClick: () => onSelect?.(culture.id),
          onKeyDown: (event) => handleKeyDown(event, index),
          children: [
            /* @__PURE__ */ jsx("span", { className: "yg-culture-ring", "data-selected": selected || void 0, children: /* @__PURE__ */ jsx(
              LivingCultureAvatar,
              {
                seed: culture.seed ?? culture.id,
                form: culture.form,
                pigment: culture.pigment,
                state: culture.state,
                prop: culture.prop,
                size: avatarSize,
                animated,
                trackCursor: selected,
                externalGaze,
                label: ""
              }
            ) }),
            showLabels && /* @__PURE__ */ jsxs("span", { className: "yg-culture-caption", children: [
              /* @__PURE__ */ jsx("span", { className: "yg-culture-role", children: culture.roleLabel }),
              /* @__PURE__ */ jsx("span", { className: "yg-culture-state", "data-state": culture.state, children: stateText })
            ] })
          ]
        },
        culture.id
      );
    }) }),
    activeCulture?.summary && /* @__PURE__ */ jsx(CausalShutter, { mode: "optical", triggerKey: `${activeCulture.id}:${activeCulture.state}`, children: /* @__PURE__ */ jsxs("div", { className: "yg-culture-tray-foot", role: "status", children: [
      /* @__PURE__ */ jsx(
        "span",
        {
          className: "yg-culture-foot-dot",
          "data-state": activeCulture.state,
          "aria-hidden": "true"
        }
      ),
      /* @__PURE__ */ jsx("span", { className: "yg-culture-foot-role", children: activeCulture.roleLabel }),
      /* @__PURE__ */ jsx("span", { className: "yg-culture-foot-summary", children: activeCulture.summary })
    ] }) })
  ] });
}
var BEAD_SLOTS = Array.from(
  { length: 10 },
  (_, rank) => ({ id: `bead-${rank}`, rank })
);
var LEDGER_STATUS_GLYPHS = {
  verified: { variant: "equals", tone: "success", label: "Verified", word: "verified" },
  breach: { variant: "cross", tone: "danger", label: "Breach", word: "halted" },
  pending: { variant: "asterisk", tone: "warning", label: "Pending", word: "approval" },
  neutral: null
};
function QuantizedLedgerTrace({
  rowId,
  detail,
  traceSteps,
  isOpen
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "yg-ledger-trace",
      "data-open": isOpen || void 0,
      "aria-hidden": !isOpen || void 0,
      inert: !isOpen,
      children: /* @__PURE__ */ jsx("div", { className: "yg-ledger-trace-inner", children: /* @__PURE__ */ jsxs(InkArrival, { active: isOpen, className: "yg-ledger-stem-wrap", children: [
        detail && /* @__PURE__ */ jsx("div", { className: "yg-ledger-detail", children: detail }),
        traceSteps.length > 0 && /* @__PURE__ */ jsx("ol", { className: "yg-ledger-stem", children: traceSteps.map((step) => /* @__PURE__ */ jsx("li", { className: "yg-ledger-step", children: step }, `${rowId}:${step}`)) })
      ] }) })
    }
  );
}
function QuantizedLedgerDensityTrack({ ratio }) {
  if (typeof ratio !== "number" || !Number.isFinite(ratio)) {
    return /* @__PURE__ */ jsx(
      "span",
      {
        className: "yg-ledger-beads yg-ledger-beads-unavailable",
        "data-unavailable": "true",
        role: "img",
        "aria-label": "Density unavailable",
        children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2014" })
      }
    );
  }
  const clampedRatio = Math.max(0, Math.min(1, ratio));
  const filledBeads = Math.max(
    0,
    Math.min(BEAD_SLOTS.length, Math.round(clampedRatio * BEAD_SLOTS.length))
  );
  const anchorRank = filledBeads - 1;
  return /* @__PURE__ */ jsx("span", { className: "yg-ledger-beads", "aria-hidden": "true", children: BEAD_SLOTS.map((bead) => /* @__PURE__ */ jsx(
    "span",
    {
      className: "yg-ledger-bead",
      "data-lit": bead.rank < filledBeads || void 0,
      "data-anchor": bead.rank === anchorRank || void 0
    },
    bead.id
  )) });
}
function QuantizedLedgerItem({
  row,
  isOpen,
  onToggle
}) {
  const traceSteps = row.trace ?? [];
  const hasTrace = Boolean(traceSteps.length > 0 || row.detail);
  const statusGlyph = row.status ? LEDGER_STATUS_GLYPHS[row.status] : null;
  const stateWord = row.stateLabel ?? statusGlyph?.word ?? "\u2014";
  const pmVariant = hasTrace ? isOpen ? "minus" : "plus" : "dot";
  return /* @__PURE__ */ jsxs("li", { className: "yg-ledger-item", "data-open": isOpen || void 0, children: [
    /* @__PURE__ */ jsx("div", { className: "yg-ledger-row", children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        className: "yg-ledger-trigger",
        disabled: !hasTrace,
        "aria-expanded": hasTrace ? isOpen : void 0,
        onClick: hasTrace ? onToggle : void 0,
        children: [
          /* @__PURE__ */ jsxs("span", { className: "yg-ledger-scope", children: [
            /* @__PURE__ */ jsx("span", { className: "yg-ledger-pm", children: /* @__PURE__ */ jsx(KineticGlyph, { variant: pmVariant, size: 11 }) }),
            /* @__PURE__ */ jsx("span", { className: "yg-ledger-title", children: row.title })
          ] }),
          /* @__PURE__ */ jsxs("span", { className: "yg-ledger-state", children: [
            statusGlyph && /* @__PURE__ */ jsx(
              KineticGlyph,
              {
                variant: statusGlyph.variant,
                size: 11,
                tone: statusGlyph.tone,
                label: statusGlyph.label
              }
            ),
            /* @__PURE__ */ jsx("span", { children: stateWord })
          ] }),
          /* @__PURE__ */ jsx(QuantizedLedgerDensityTrack, { ratio: row.ratio }),
          /* @__PURE__ */ jsx("span", { className: "yg-ledger-value", children: row.valueLabel })
        ]
      }
    ) }),
    hasTrace && /* @__PURE__ */ jsx(
      QuantizedLedgerTrace,
      {
        rowId: row.id,
        detail: row.detail,
        traceSteps,
        isOpen
      }
    )
  ] });
}
function QuantizedLedger({
  label,
  rows,
  defaultExpandedIds = [],
  className
}) {
  const [expanded, setExpanded] = useState(defaultExpandedIds);
  function toggleRow(id) {
    setExpanded((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  }
  return /* @__PURE__ */ jsxs("section", { className: cx("yg-ledger", className), "aria-label": label, children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-ledger-cols", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx("span", { children: "+ SCOPE" }),
      /* @__PURE__ */ jsx("span", { children: "STATE" }),
      /* @__PURE__ */ jsx("span", { children: "DENSITY" }),
      /* @__PURE__ */ jsx("span", { className: "yg-ledger-col-num", children: "METRIC" })
    ] }),
    /* @__PURE__ */ jsx("ol", { className: "yg-ledger-list", children: rows.map((row) => /* @__PURE__ */ jsx(
      QuantizedLedgerItem,
      {
        row,
        isOpen: expanded.includes(row.id),
        onToggle: () => toggleRow(row.id)
      },
      row.id
    )) })
  ] });
}
var REALITY_CELLS = Array.from(
  { length: 25 },
  (_, pos) => {
    const r = Math.floor(pos / 5);
    const c = pos % 5;
    return { id: `rx-${pos}`, diag: r === c || r + c === 4 };
  }
);
function HonestRealityTray({
  title,
  reason,
  elapsedLabel,
  tone = "unavailable",
  retryLabel = "Retry",
  onRetry,
  pending = false,
  disabled = false,
  className
}) {
  const glyphTone = tone === "stale" ? "warning" : "danger";
  const glyphVariant = tone === "stale" ? "asterisk" : "cross";
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-reality-tray", className), "data-tone": tone, role: "status", children: [
    /* @__PURE__ */ jsx("div", { className: "yg-reality-matrix", "aria-hidden": "true", children: REALITY_CELLS.map((cell) => /* @__PURE__ */ jsx("span", { className: "yg-reality-cell", "data-diag": cell.diag || void 0 }, cell.id)) }),
    /* @__PURE__ */ jsxs("div", { className: "yg-reality-body", children: [
      /* @__PURE__ */ jsxs("div", { className: "yg-reality-head", children: [
        /* @__PURE__ */ jsx(KineticGlyph, { variant: glyphVariant, size: 11, tone: glyphTone }),
        /* @__PURE__ */ jsx("span", { className: "yg-reality-title", children: title }),
        elapsedLabel && /* @__PURE__ */ jsxs("span", { className: "yg-reality-elapsed", children: [
          "\xB7 ",
          elapsedLabel
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "yg-reality-reason", children: reason })
    ] }),
    onRetry && /* @__PURE__ */ jsx("div", { className: "yg-reality-action", children: /* @__PURE__ */ jsxs(
      Button,
      {
        emphasis: "soft",
        size: "compact",
        pending,
        disabled,
        onClick: onRetry,
        children: [
          retryLabel,
          /* @__PURE__ */ jsxs("span", { "aria-hidden": "true", children: [
            " ",
            "\u2197"
          ] })
        ]
      }
    ) })
  ] });
}

export {
  FreeCultureTray,
  QuantizedLedger,
  HonestRealityTray
};

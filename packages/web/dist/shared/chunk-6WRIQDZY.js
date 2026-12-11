"use client";
import {
  LivingCultureAvatar
} from "./chunk-R4S7HJM6.js";
import {
  KineticGlyph
} from "./chunk-YTDXDS6O.js";
import {
  Button
} from "./chunk-JYPFKERW.js";
import {
  cx
} from "./chunk-NB4ZIF2J.js";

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
function resolveListboxKeyIndex(key, index, length) {
  if (length <= 0) return null;
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % length;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + length) % length;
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
  animated = true,
  avatarSize = 54,
  className
}) {
  const itemRefs = useRef([]);
  const activeId = selectedId ?? cultures[0]?.id;
  const activeCulture = cultures.find((item) => item.id === activeId) ?? cultures[0];
  function handleKeyDown(event, index) {
    const nextIndex = resolveListboxKeyIndex(event.key, index, cultures.length);
    if (nextIndex === null) return;
    event.preventDefault();
    const target = cultures[nextIndex];
    if (!target) return;
    onSelect?.(target.id);
    itemRefs.current[nextIndex]?.focus();
  }
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-culture-tray", className), children: [
    /* @__PURE__ */ jsx("div", { className: "yg-culture-tray-stage", role: "listbox", "aria-label": label, children: cultures.map((culture, index) => {
      const selected = culture.id === activeId;
      return /* @__PURE__ */ jsxs(
        "button",
        {
          ref: (node) => {
            itemRefs.current[index] = node;
          },
          type: "button",
          role: "option",
          className: "yg-culture-slot",
          "aria-selected": selected,
          tabIndex: selected ? 0 : -1,
          "data-selected": selected || void 0,
          "data-state": culture.state,
          onClick: () => onSelect?.(culture.id),
          onKeyDown: (event) => handleKeyDown(event, index),
          children: [
            /* @__PURE__ */ jsx(
              LivingCultureAvatar,
              {
                seed: culture.seed ?? culture.id,
                form: culture.form,
                pigment: culture.pigment,
                state: culture.state,
                size: avatarSize,
                animated,
                trackCursor: selected,
                externalGaze,
                label: ""
              }
            ),
            /* @__PURE__ */ jsx("span", { className: "yg-culture-role", children: culture.roleLabel }),
            /* @__PURE__ */ jsx("span", { className: "yg-culture-state", "data-state": culture.state, children: CULTURE_STATE_COPY[culture.state] })
          ]
        },
        culture.id
      );
    }) }),
    activeCulture?.summary && /* @__PURE__ */ jsxs("div", { className: "yg-culture-tray-foot", role: "status", children: [
      /* @__PURE__ */ jsx("span", { className: "yg-culture-foot-role", children: activeCulture.roleLabel }),
      /* @__PURE__ */ jsx("span", { className: "yg-culture-foot-summary", children: activeCulture.summary })
    ] })
  ] });
}
var BEAD_SLOTS = Array.from(
  { length: 10 },
  (_, rank) => ({ id: `bead-${rank}`, rank })
);
var LEDGER_STATUS_GLYPHS = {
  verified: { variant: "equals", tone: "success", label: "Verified" },
  breach: { variant: "cross", tone: "danger", label: "Breach" },
  pending: { variant: "asterisk", tone: "warning", label: "Pending" },
  neutral: null
};
function QuantizedLedgerItem({
  row,
  indexCode,
  isOpen,
  onToggle
}) {
  const hasTrace = Boolean(row.trace?.length || row.detail);
  const filledBeads = Math.max(
    0,
    Math.min(
      BEAD_SLOTS.length,
      Math.round(Math.max(0, Math.min(1, row.ratio)) * BEAD_SLOTS.length)
    )
  );
  const statusGlyph = row.status ? LEDGER_STATUS_GLYPHS[row.status] : null;
  const traceSteps = row.trace ?? [];
  return /* @__PURE__ */ jsxs("li", { className: "yg-ledger-item", "data-open": isOpen || void 0, children: [
    /* @__PURE__ */ jsx("div", { className: "yg-ledger-row", children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        className: "yg-ledger-trigger",
        disabled: !hasTrace,
        "aria-expanded": hasTrace ? isOpen : void 0,
        onClick: () => {
          if (hasTrace) onToggle();
        },
        children: [
          /* @__PURE__ */ jsx("span", { className: "yg-ledger-index", children: indexCode }),
          /* @__PURE__ */ jsx("span", { className: "yg-ledger-title", children: row.title }),
          /* @__PURE__ */ jsx("span", { className: "yg-ledger-beads", "aria-hidden": "true", children: BEAD_SLOTS.map((bead) => /* @__PURE__ */ jsx(
            "span",
            {
              className: "yg-ledger-bead",
              "data-lit": bead.rank < filledBeads || void 0
            },
            bead.id
          )) }),
          /* @__PURE__ */ jsx("span", { className: "yg-ledger-value", children: row.valueLabel }),
          /* @__PURE__ */ jsxs("span", { className: "yg-ledger-end", children: [
            statusGlyph && /* @__PURE__ */ jsx(
              KineticGlyph,
              {
                variant: statusGlyph.variant,
                size: 12,
                tone: statusGlyph.tone,
                label: statusGlyph.label
              }
            ),
            hasTrace && /* @__PURE__ */ jsx(KineticGlyph, { variant: isOpen ? "minus" : "plus", size: 12 })
          ] })
        ]
      }
    ) }),
    hasTrace && isOpen && /* @__PURE__ */ jsxs("div", { className: "yg-ledger-trace", children: [
      row.detail && /* @__PURE__ */ jsx("div", { className: "yg-ledger-detail", children: row.detail }),
      traceSteps.length > 0 && /* @__PURE__ */ jsx("ol", { className: "yg-ledger-stem", children: traceSteps.map((step) => /* @__PURE__ */ jsxs("li", { className: "yg-ledger-step", children: [
        /* @__PURE__ */ jsx("span", { className: "yg-ledger-step-dot", "aria-hidden": "true" }),
        /* @__PURE__ */ jsx("span", { children: step })
      ] }, `${row.id}:${step}`)) })
    ] })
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
  return /* @__PURE__ */ jsx("section", { className: cx("yg-ledger", className), "aria-label": label, children: /* @__PURE__ */ jsx("ul", { className: "yg-ledger-list", children: rows.map((row, idx) => /* @__PURE__ */ jsx(
    QuantizedLedgerItem,
    {
      row,
      indexCode: row.index ?? String(idx + 1).padStart(2, "0"),
      isOpen: expanded.includes(row.id),
      onToggle: () => toggleRow(row.id)
    },
    row.id
  )) }) });
}
var REALITY_MATRIX_CELLS = Array.from({ length: 25 }, (_, pos) => ({ id: `rm-${pos}`, center: pos === 12 }));
function HonestRealityTray({
  title,
  reason,
  elapsedLabel,
  tone = "unavailable",
  retryLabel = "Retry",
  onRetry,
  pending = false,
  className
}) {
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cx("yg-reality-tray", className),
      "data-tone": tone,
      role: "status",
      "aria-live": "polite",
      children: [
        /* @__PURE__ */ jsx("div", { className: "yg-reality-matrix", "aria-hidden": "true", children: REALITY_MATRIX_CELLS.map((cell) => /* @__PURE__ */ jsx("span", { className: "yg-reality-cell", "data-center": cell.center || void 0, children: "\xD7" }, cell.id)) }),
        /* @__PURE__ */ jsxs("div", { className: "yg-reality-body", children: [
          /* @__PURE__ */ jsxs("div", { className: "yg-reality-head", children: [
            /* @__PURE__ */ jsx("strong", { className: "yg-reality-title", children: title }),
            elapsedLabel && /* @__PURE__ */ jsx("span", { className: "yg-reality-elapsed", children: elapsedLabel })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "yg-reality-reason", children: reason })
        ] }),
        onRetry && /* @__PURE__ */ jsx("div", { className: "yg-reality-action", children: /* @__PURE__ */ jsx(Button, { emphasis: "soft", size: "compact", pending, onClick: onRetry, children: retryLabel }) })
      ]
    }
  );
}

export {
  FreeCultureTray,
  QuantizedLedger,
  HonestRealityTray
};

"use client";
import {
  countDecimalPlaces
} from "./chunk-JIRAHYLO.js";
import {
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/guardband-tray.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var GUARDBAND_SLOT_IDS = Array.from({ length: 32 }, (_, pos) => `gb-${pos}`);
function resolveGuardbandScale(value, limit, max) {
  if (Number.isFinite(max) && max > 0) return max;
  const maxLimit = Number.isFinite(limit) && limit > 0 ? limit : 0;
  const maxValue = Number.isFinite(value) && value > 0 ? value : 0;
  return Math.max(1, maxLimit, maxValue);
}
function buildUnavailableGuardband(value, limit, safeMax, safeSlots, suffix) {
  const hasValue = Number.isFinite(value);
  const hasLimit = Number.isFinite(limit);
  const clampedLimit = hasLimit ? Math.max(0, Math.min(safeMax, limit)) : 0;
  const limitSlot = hasLimit ? Math.round(clampedLimit / safeMax * safeSlots) : null;
  const valueLabel = hasValue ? `${value}${suffix}` : "\xD7 unavailable";
  const limitLabel = hasLimit ? `${limit}${suffix}` : "\xD7 unavailable";
  return {
    unavailable: true,
    breached: false,
    safeMax,
    clampedValue: 0,
    clampedLimit,
    visualFilledSlots: 0,
    visualLimitSlot: limitSlot,
    readingText: `${valueLabel} / ${limitLabel}`,
    statusText: "\xD7 reading unavailable",
    meterText: `Reading unavailable (${valueLabel} of ${limitLabel} limit)`
  };
}
function resolveGuardbandState(value, limit, max, safeSlots, suffix) {
  const safeMax = resolveGuardbandScale(value, limit, max);
  if (!Number.isFinite(value) || !Number.isFinite(limit)) {
    return buildUnavailableGuardband(value, limit, safeMax, safeSlots, suffix);
  }
  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const clampedLimit = Math.max(0, Math.min(safeMax, limit));
  const filledSlots = Math.round(clampedValue / safeMax * safeSlots);
  const limitSlot = Math.round(clampedLimit / safeMax * safeSlots);
  const breached = value > limit;
  const visualLimitSlot = breached ? Math.min(limitSlot, safeSlots - 1) : limitSlot;
  const visualFilledSlots = breached ? Math.max(filledSlots, visualLimitSlot + 1) : filledSlots;
  const deltaDecimals = Math.min(
    15,
    Math.max(4, countDecimalPlaces(value), countDecimalPlaces(limit))
  );
  const delta = Number(Math.abs(value - limit).toFixed(deltaDecimals));
  return {
    unavailable: false,
    breached,
    safeMax,
    clampedValue,
    clampedLimit,
    visualFilledSlots,
    visualLimitSlot,
    readingText: `${value}${suffix} / ${limit}${suffix}`,
    statusText: breached ? `\xD7 +${delta}${suffix} over guardband` : `= ${delta}${suffix} headroom`,
    meterText: `${value}${suffix} of ${limit}${suffix} limit`
  };
}
function GuardbandTray({
  label,
  value,
  limit,
  max,
  unit = "",
  slots = 16,
  detail,
  step = 1,
  onValueChange,
  className
}) {
  const safeSlots = Number.isFinite(slots) ? Math.max(4, Math.min(32, Math.round(slots))) : 16;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const suffix = unit ? ` ${unit}` : "";
  const state = resolveGuardbandState(value, limit, max, safeSlots, suffix);
  const stepDecimals = Math.min(
    15,
    Math.max(
      countDecimalPlaces(value),
      countDecimalPlaces(safeStep),
      countDecimalPlaces(state.safeMax)
    )
  );
  const stepGuardband = (delta) => {
    const bounded = delta < 0 ? Math.max(0, value + delta) : Math.min(state.safeMax, value + delta);
    const next = Number(bounded.toFixed(stepDecimals));
    if (next !== value) onValueChange?.(next);
  };
  const activeSlots = GUARDBAND_SLOT_IDS.slice(0, safeSlots);
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cx("yg-guardband", className),
      "data-breached": state.breached || void 0,
      "data-unavailable": state.unavailable || void 0,
      "aria-label": label,
      children: [
        !state.unavailable && /* @__PURE__ */ jsx(
          "meter",
          {
            className: "yg-guardband-meter",
            "aria-label": label,
            min: 0,
            max: state.safeMax,
            high: state.clampedLimit,
            value: state.clampedValue,
            children: state.meterText
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "yg-guardband-head", children: [
          /* @__PURE__ */ jsxs("span", { className: "yg-guardband-label", children: [
            label,
            detail && /* @__PURE__ */ jsxs("span", { className: "yg-guardband-detail", children: [
              " \xB7 ",
              detail
            ] })
          ] }),
          /* @__PURE__ */ jsx(
            "span",
            {
              className: "yg-guardband-status",
              "data-breached": state.breached || void 0,
              "data-unavailable": state.unavailable || void 0,
              children: state.statusText
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "yg-guardband-tray", children: [
          /* @__PURE__ */ jsxs("div", { className: "yg-guardband-val-box", children: [
            /* @__PURE__ */ jsx("span", { className: "yg-guardband-reading", children: state.readingText }),
            onValueChange && !state.unavailable && /* @__PURE__ */ jsxs("div", { className: "yg-detent-pair", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "yg-detent-btn",
                  disabled: value <= 0,
                  "aria-label": `Decrease ${label}`,
                  onClick: () => stepGuardband(-safeStep),
                  children: "\u2212"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "yg-detent-btn",
                  disabled: value >= state.safeMax,
                  "aria-label": `Increase ${label}`,
                  onClick: () => stepGuardband(safeStep),
                  children: "+"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "yg-guardband-bar", "aria-hidden": "true", children: activeSlots.map((slotId, idx) => {
            const filled = idx < state.visualFilledSlots;
            const isOver = state.breached && filled && state.visualLimitSlot !== null && idx >= state.visualLimitSlot;
            const isThreshold = state.visualLimitSlot !== null && idx === state.visualLimitSlot;
            return /* @__PURE__ */ jsx(
              "span",
              {
                className: "yg-guardband-slot",
                "data-filled": filled || void 0,
                "data-over": isOver || void 0,
                "data-threshold": isThreshold || void 0,
                children: isOver ? /* @__PURE__ */ jsx("span", { className: "yg-guardband-breach", children: "\xD7" }) : /* @__PURE__ */ jsx("span", { className: "yg-guardband-dot" })
              },
              slotId
            );
          }) })
        ] })
      ]
    }
  );
}

export {
  GuardbandTray
};

"use client";
import {
  cssVars,
  cx
} from "./chunk-NB4ZIF2J.js";

// packages/web/src/controls/atelier.tsx
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function KineticGlyph({
  variant,
  active = false,
  size = 14,
  tone = "neutral",
  label,
  className
}) {
  const decorative = !label;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "none",
      className: cx("yg-kinetic-glyph", className),
      "data-variant": variant,
      "data-active": active || void 0,
      "data-tone": tone !== "neutral" ? tone : void 0,
      role: decorative ? void 0 : "img",
      "aria-hidden": decorative || void 0,
      "aria-label": label,
      children: [
        (variant === "plus" || variant === "minus" || variant === "cross") && /* @__PURE__ */ jsxs("g", { className: "yg-kg-cross-group", children: [
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-bar-h",
              x1: "3",
              y1: "8",
              x2: "13",
              y2: "8",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-bar-v",
              x1: "8",
              y1: "3",
              x2: "8",
              y2: "13",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          )
        ] }),
        (variant === "asterisk" || variant === "equals") && /* @__PURE__ */ jsxs("g", { className: "yg-kg-receipt-group", children: [
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-arm-a",
              x1: "3",
              y1: "8",
              x2: "13",
              y2: "8",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-arm-b",
              x1: "3",
              y1: "8",
              x2: "13",
              y2: "8",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-arm-c",
              x1: "3",
              y1: "8",
              x2: "13",
              y2: "8",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          )
        ] }),
        variant === "dot" && /* @__PURE__ */ jsx("circle", { cx: "8", cy: "8", r: "2.4", fill: "currentColor" }),
        variant === "one" && /* @__PURE__ */ jsxs("g", { stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "butt", children: [
          /* @__PURE__ */ jsx("line", { x1: "8", y1: "3", x2: "8", y2: "13" }),
          /* @__PURE__ */ jsx("line", { x1: "5.6", y1: "5.2", x2: "8", y2: "3.4" }),
          /* @__PURE__ */ jsx("line", { x1: "5.5", y1: "13", x2: "10.5", y2: "13" })
        ] }),
        variant === "zero" && /* @__PURE__ */ jsx(
          "rect",
          {
            x: "4.5",
            y: "3.2",
            width: "7",
            height: "9.6",
            rx: "2",
            stroke: "currentColor",
            strokeWidth: "1.5",
            fill: "none"
          }
        )
      ]
    }
  );
}
var OPTICAL_GLYPHS = [".", "+", "\u2212", "=", "\xD7", "*", "1", "0"];
var BAYER_4X4_CELLS = [
  0,
  8,
  2,
  10,
  12,
  4,
  14,
  6,
  3,
  11,
  1,
  9,
  15,
  7,
  13,
  5
].map((rank, pos) => ({ id: `bayer-${pos}`, threshold: rank / 16 }));
function CausalShutter({
  mode = "optical",
  triggerKey = 0,
  progress = 0,
  children,
  className
}) {
  const [sweeping, setSweeping] = useState(false);
  const previousKey = useRef(triggerKey);
  useLayoutEffect(() => {
    if (mode !== "optical") {
      previousKey.current = triggerKey;
      setSweeping(false);
      return;
    }
    if (previousKey.current === triggerKey) return;
    previousKey.current = triggerKey;
    const reduced = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setSweeping(false);
      return;
    }
    setSweeping(true);
    const timer = setTimeout(() => setSweeping(false), 260);
    return () => {
      clearTimeout(timer);
      setSweeping(false);
    };
  }, [mode, triggerKey]);
  const clamped = Math.max(0, Math.min(1, progress));
  const bayerActive = mode === "bayer" && clamped > 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-causal-shutter", className),
      "data-mode": mode,
      "data-sweeping": sweeping || void 0,
      "data-bayer-active": bayerActive || void 0,
      children: [
        /* @__PURE__ */ jsx("div", { className: "yg-causal-shutter-content", children }),
        mode === "optical" && sweeping && /* @__PURE__ */ jsx("div", { className: "yg-shutter-veil", "aria-hidden": "true", children: OPTICAL_GLYPHS.map((glyph, index) => /* @__PURE__ */ jsx(
          "span",
          {
            className: "yg-shutter-cell",
            style: cssVars({ "--yg-shutter-index": index }),
            children: glyph
          },
          glyph
        )) }),
        mode === "bayer" && bayerActive && /* @__PURE__ */ jsx("div", { className: "yg-bayer-grid", "aria-hidden": "true", children: BAYER_4X4_CELLS.map((cell) => /* @__PURE__ */ jsx(
          "span",
          {
            className: "yg-bayer-cell",
            "data-lit": clamped > cell.threshold || void 0
          },
          cell.id
        )) })
      ]
    }
  );
}
function BinaryGate({
  label,
  checked,
  onCheckedChange,
  disabled = false,
  offLabel = "0",
  onLabel = "1",
  description,
  className
}) {
  const descId = useId();
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-binary-gate-row", className), "data-disabled": disabled || void 0, children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-binary-gate-copy", children: [
      /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-label", children: label }),
      description && /* @__PURE__ */ jsx("span", { id: descId, className: "yg-help", children: description })
    ] }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        role: "switch",
        className: "yg-binary-gate",
        "aria-checked": checked,
        "aria-label": label,
        "aria-describedby": description ? descId : void 0,
        disabled,
        "data-armed": checked || void 0,
        onClick: () => {
          if (!disabled) onCheckedChange(!checked);
        },
        children: [
          /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-carriage", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-slot", "data-active": !checked || void 0, children: offLabel }),
          /* @__PURE__ */ jsxs("span", { className: "yg-binary-gate-slot", "data-active": checked || void 0, children: [
            /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-dot", "aria-hidden": "true" }),
            onLabel
          ] })
        ]
      }
    )
  ] });
}
function isElementRtl(node) {
  return node !== null && typeof window !== "undefined" && typeof window.getComputedStyle === "function" && window.getComputedStyle(node).direction === "rtl";
}
function railKeyStep(key, rtl) {
  if (key === "ArrowDown" || (rtl ? key === "ArrowLeft" : key === "ArrowRight")) return "next";
  if (key === "ArrowUp" || (rtl ? key === "ArrowRight" : key === "ArrowLeft")) return "prev";
  if (key === "Home") return "first";
  if (key === "End") return "last";
  return null;
}
function CoordinateRail({
  label,
  options,
  value,
  onValueChange,
  className
}) {
  const itemRefs = useRef([]);
  const selectedIndex = options.findIndex((item) => item.id === value);
  const activeIndex = Math.max(0, selectedIndex);
  const firstEnabledIndex = options.findIndex((item) => !item.disabled);
  const tabStopIndex = selectedIndex >= 0 && !options[selectedIndex]?.disabled ? selectedIndex : firstEnabledIndex;
  function moveFocus(startIndex, step) {
    if (!options.length) return;
    let next = startIndex;
    for (let i = 0; i < options.length; i += 1) {
      next = (next + step + options.length) % options.length;
      const candidate = options[next];
      if (candidate && !candidate.disabled) {
        onValueChange(candidate.id);
        itemRefs.current[next]?.focus();
        return;
      }
    }
  }
  function handleKeyDown(event, index) {
    const action = railKeyStep(event.key, isElementRtl(event.currentTarget));
    if (!action) return;
    event.preventDefault();
    if (action === "next") moveFocus(index, 1);
    else if (action === "prev") moveFocus(index, -1);
    else if (action === "first") moveFocus(options.length - 1, 1);
    else moveFocus(0, -1);
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "tablist",
      "aria-label": label,
      className: cx("yg-coordinate-rail", className),
      style: cssVars({
        "--yg-rail-count": Math.max(1, options.length),
        "--yg-rail-index": activeIndex
      }),
      children: [
        /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-carriage", "aria-hidden": "true" }),
        options.map((option, index) => {
          const selected = option.id === value;
          const code = option.index ?? String(index + 1).padStart(2, "0");
          return /* @__PURE__ */ jsxs(
            "button",
            {
              ref: (node) => {
                itemRefs.current[index] = node;
              },
              type: "button",
              role: "tab",
              className: "yg-coordinate-rail-item",
              "aria-selected": selected,
              disabled: option.disabled,
              tabIndex: index === tabStopIndex ? 0 : -1,
              "data-selected": selected || void 0,
              onClick: () => {
                if (!option.disabled) onValueChange(option.id);
              },
              onKeyDown: (event) => handleKeyDown(event, index),
              children: [
                /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-index", children: code }),
                /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-label", children: option.label })
              ]
            },
            option.id
          );
        })
      ]
    }
  );
}
var VERNIER_TICKS = Array.from({ length: 25 }, (_, pos) => ({
  id: `vt-${pos}`,
  ratio: pos / 24,
  major: pos % 6 === 0
}));
function resolveVernierKeyValue(key, clamped, min, max, step, largeStep, rtl) {
  if (key === "ArrowUp" || (rtl ? key === "ArrowLeft" : key === "ArrowRight")) {
    return clamped + step;
  }
  if (key === "ArrowDown" || (rtl ? key === "ArrowRight" : key === "ArrowLeft")) {
    return clamped - step;
  }
  if (key === "PageUp") return clamped + largeStep;
  if (key === "PageDown") return clamped - largeStep;
  if (key === "Home") return min;
  if (key === "End") return max;
  return null;
}
var NUMERIC_DRAFT_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
function countDecimalPlaces(num) {
  if (!Number.isFinite(num)) return 0;
  const text = num.toString().toLowerCase();
  if (text.includes("e-")) {
    const [mantissa = "", expPart = "0"] = text.split("e-");
    const frac = mantissa.includes(".") ? mantissa.split(".")[1]?.length ?? 0 : 0;
    return frac + Number.parseInt(expPart, 10);
  }
  return text.includes(".") ? text.split(".")[1]?.length ?? 0 : 0;
}
function parseVernierDraft(raw, unit) {
  let text = raw.trim().replace(/\u2212/g, "-").replace(/,/g, "");
  const trimmedUnit = unit.trim();
  if (trimmedUnit && text.toLowerCase().endsWith(trimmedUnit.toLowerCase())) {
    text = text.slice(0, -trimmedUnit.length).trim();
  }
  if (!NUMERIC_DRAFT_RE.test(text)) return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}
function CalibratedVernier({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  disabled = false,
  onValueChange,
  onGazeChange,
  formatValue,
  className
}) {
  const trackRef = useRef(null);
  const editInputRef = useRef(null);
  const draggingRef = useRef(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const labelId = useId();
  useEffect(() => {
    if (disabled) {
      setEditing(false);
      return;
    }
    if (!editing) return;
    editInputRef.current?.focus();
    editInputRef.current?.select();
  }, [disabled, editing]);
  const span = Math.max(step, max - min);
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = (clamped - min) / span;
  const pct = Number((ratio * 100).toFixed(3));
  const formatted = formatValue ? formatValue(clamped) : `${clamped}${unit ? ` ${unit}` : ""}`;
  const decimals = Math.min(
    15,
    Math.max(countDecimalPlaces(step), countDecimalPlaces(min), countDecimalPlaces(max))
  );
  function quantize(raw) {
    const snapped = min + Math.round((raw - min) / step) * step;
    const rounded = Number(snapped.toFixed(decimals));
    return Math.max(min, Math.min(max, rounded));
  }
  function updateFromClientX(clientX) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const screenNorm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const norm = isElementRtl(track) ? 1 - screenNorm : screenNorm;
    const next = quantize(min + norm * span);
    if (next !== clamped) onValueChange(next);
    onGazeChange?.(screenNorm * 2 - 1);
  }
  function handlePointerDown(event) {
    if (disabled) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus();
    updateFromClientX(event.clientX);
  }
  function handlePointerMove(event) {
    if (!draggingRef.current || disabled) return;
    updateFromClientX(event.clientX);
  }
  function handlePointerEnd(event) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onGazeChange?.(null);
  }
  function handleSliderKeyDown(event) {
    if (disabled) return;
    const largeStep = Math.max(step, quantize(min + span * 0.1) - min);
    const raw = resolveVernierKeyValue(
      event.key,
      clamped,
      min,
      max,
      step,
      largeStep,
      isElementRtl(trackRef.current)
    );
    if (raw === null) return;
    event.preventDefault();
    const next = quantize(raw);
    if (next !== clamped) onValueChange(next);
  }
  function commitDraft() {
    if (!disabled) {
      const parsed = parseVernierDraft(draft, unit);
      if (parsed !== null) {
        const next = quantize(parsed);
        if (next !== clamped) onValueChange(next);
      }
    }
    setEditing(false);
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-vernier", className),
      "data-disabled": disabled || void 0,
      style: cssVars({ "--yg-vernier-pct": `${pct}%` }),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "yg-vernier-head", children: [
          /* @__PURE__ */ jsx("span", { id: labelId, className: "yg-vernier-label", children: label }),
          editing && !disabled ? /* @__PURE__ */ jsx(
            "input",
            {
              ref: editInputRef,
              type: "text",
              inputMode: "decimal",
              className: "yg-vernier-input",
              "aria-label": `Edit ${label}`,
              disabled,
              value: draft,
              onChange: (event) => setDraft(event.target.value),
              onBlur: commitDraft,
              onKeyDown: (event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitDraft();
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  setEditing(false);
                }
              }
            }
          ) : /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: "yg-vernier-readout",
              disabled,
              "aria-label": `Edit ${label}, current value ${formatted}`,
              onClick: () => {
                if (disabled) return;
                setDraft(String(clamped));
                setEditing(true);
              },
              children: formatted
            }
          )
        ] }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: trackRef,
            role: "slider",
            tabIndex: disabled ? -1 : 0,
            className: "yg-vernier-track",
            "aria-labelledby": labelId,
            "aria-valuemin": min,
            "aria-valuemax": max,
            "aria-valuenow": clamped,
            "aria-valuetext": formatted,
            "aria-disabled": disabled || void 0,
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: handlePointerEnd,
            onPointerCancel: handlePointerEnd,
            onKeyDown: handleSliderKeyDown,
            children: [
              /* @__PURE__ */ jsx("div", { className: "yg-vernier-ticks", "aria-hidden": "true", children: VERNIER_TICKS.map((tick) => /* @__PURE__ */ jsx(
                "span",
                {
                  className: "yg-vernier-tick",
                  "data-major": tick.major || void 0,
                  "data-passed": tick.ratio <= ratio + 1e-3 || void 0
                },
                tick.id
              )) }),
              /* @__PURE__ */ jsx("span", { className: "yg-vernier-needle", "aria-hidden": "true" })
            ]
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "yg-vernier-bounds", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxs("span", { children: [
            min,
            unit ? ` ${unit}` : ""
          ] }),
          /* @__PURE__ */ jsxs("span", { children: [
            max,
            unit ? ` ${unit}` : ""
          ] })
        ] })
      ]
    }
  );
}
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
  className
}) {
  const safeSlots = Math.max(4, Math.min(32, Math.round(slots)));
  const suffix = unit ? ` ${unit}` : "";
  const state = resolveGuardbandState(value, limit, max, safeSlots, suffix);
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
          /* @__PURE__ */ jsx("span", { className: "yg-guardband-label", children: label }),
          /* @__PURE__ */ jsx("span", { className: "yg-guardband-reading", children: state.readingText })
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
        }) }),
        /* @__PURE__ */ jsxs("div", { className: "yg-guardband-foot", children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              className: "yg-guardband-status",
              "data-breached": state.breached || void 0,
              "data-unavailable": state.unavailable || void 0,
              children: state.statusText
            }
          ),
          detail && /* @__PURE__ */ jsx("span", { className: "yg-meta", children: detail })
        ] })
      ]
    }
  );
}

export {
  KineticGlyph,
  CausalShutter,
  BinaryGate,
  CoordinateRail,
  CalibratedVernier,
  GuardbandTray
};

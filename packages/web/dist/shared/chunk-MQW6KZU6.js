"use client";
import {
  countDecimalPlaces
} from "./chunk-JIRAHYLO.js";
import {
  cssVars,
  cx,
  isNodeRtl
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/calibrated-vernier.tsx
import { useEffect, useId, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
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
function resolveVernierStatus(clamped, limit, unit, statusText) {
  if (statusText !== void 0) {
    const breached2 = limit !== void 0 && Number.isFinite(limit) && clamped > limit;
    return { text: statusText, breached: breached2 };
  }
  if (limit === void 0 || !Number.isFinite(limit)) {
    return { text: null, breached: false };
  }
  const breached = clamped > limit;
  const suffix = unit ? unit : "";
  return {
    text: breached ? `\xD7 exceeds ${limit}${suffix} limit` : `= within ${limit}${suffix} safe band`,
    breached
  };
}
function resolveLimitInfo(limit, min, max, span) {
  if (limit === void 0 || !Number.isFinite(limit) || limit < min || limit > max) {
    return { index: -1, pct: 0 };
  }
  const ratio = (limit - min) / span;
  return {
    index: Math.round(ratio * (VERNIER_TICKS.length - 1)),
    pct: Number((ratio * 100).toFixed(3))
  };
}
function VernierSteppers({
  label,
  disabled,
  canDecrease,
  canIncrease,
  onDecrease,
  onIncrease
}) {
  return /* @__PURE__ */ jsxs("div", { className: "yg-detent-pair", children: [
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: "yg-detent-btn",
        disabled: disabled || !canDecrease,
        "aria-label": `Decrease ${label}`,
        onClick: onDecrease,
        children: "\u2212"
      }
    ),
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: "yg-detent-btn",
        disabled: disabled || !canIncrease,
        "aria-label": `Increase ${label}`,
        onClick: onIncrease,
        children: "+"
      }
    )
  ] });
}
function handleVernierEditorKey(event, onCommit, onCancel) {
  if (event.key === "Enter") {
    event.preventDefault();
    onCommit();
  } else if (event.key === "Escape") {
    event.preventDefault();
    onCancel();
  }
}
function VernierFigure({
  label,
  editing,
  disabled,
  draft,
  numberDisplay,
  formatted,
  unit,
  showUnit,
  inputRef,
  onDraftChange,
  onStartEdit,
  onCommit,
  onCancel
}) {
  return /* @__PURE__ */ jsxs("div", { className: "yg-vernier-figure-row", children: [
    editing && !disabled ? /* @__PURE__ */ jsx(
      "input",
      {
        ref: inputRef,
        type: "text",
        inputMode: "decimal",
        className: "yg-vernier-input",
        "aria-label": `Edit ${label}`,
        disabled,
        value: draft,
        onChange: (event) => onDraftChange(event.target.value),
        onBlur: onCommit,
        onKeyDown: (event) => handleVernierEditorKey(event, onCommit, onCancel)
      }
    ) : /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: "yg-vernier-readout",
        disabled,
        "aria-label": `Edit ${label}, current value ${formatted}`,
        onClick: onStartEdit,
        children: numberDisplay
      }
    ),
    showUnit && /* @__PURE__ */ jsx("span", { className: "yg-vernier-unit", "aria-hidden": "true", children: unit })
  ] });
}
function resolveVernierGeometry(value, min, max, step) {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const span = safeMax > safeMin ? safeMax - safeMin : 1;
  const hasFiniteValue = Number.isFinite(value);
  const finiteValue = hasFiniteValue ? value : safeMin;
  const clamped = Math.max(safeMin, Math.min(safeMax, finiteValue));
  const ratio = hasFiniteValue && safeMax > safeMin ? (clamped - safeMin) / span : 0;
  const pct = Number((ratio * 100).toFixed(3));
  const decimals = Math.min(
    15,
    Math.max(
      countDecimalPlaces(safeStep),
      countDecimalPlaces(safeMin),
      countDecimalPlaces(safeMax)
    )
  );
  return { safeMin, safeMax, safeStep, span, hasFiniteValue, clamped, ratio, pct, decimals };
}
function resolveVernierPresentation({
  hasFiniteValue,
  clamped,
  safeMin,
  safeMax,
  limit,
  unit,
  statusText,
  formatValue
}) {
  if (!hasFiniteValue) {
    return {
      numberDisplay: "\u2014",
      formatted: "Unavailable",
      status: { text: statusText ?? null, breached: false },
      canDecrease: false,
      canIncrease: safeMax > safeMin
    };
  }
  const numberDisplay = formatValue ? formatValue(clamped) : String(clamped);
  const formatted = formatValue ? numberDisplay : `${clamped}${unit ? ` ${unit}` : ""}`;
  return {
    numberDisplay,
    formatted,
    status: resolveVernierStatus(clamped, limit, unit, statusText),
    canDecrease: clamped > safeMin,
    canIncrease: clamped < safeMax
  };
}
function CalibratedVernier({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  limit,
  statusText,
  showSteppers = true,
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
  const { safeMin, safeMax, safeStep, span, hasFiniteValue, clamped, ratio, pct, decimals } = resolveVernierGeometry(value, min, max, step);
  const { numberDisplay, formatted, status, canDecrease, canIncrease } = resolveVernierPresentation(
    {
      hasFiniteValue,
      clamped,
      safeMin,
      safeMax,
      limit,
      unit,
      statusText,
      formatValue
    }
  );
  const limitInfo = resolveLimitInfo(limit, safeMin, safeMax, span);
  const limitTickIndex = limitInfo.index;
  const hasLimit = limitTickIndex >= 0;
  function emitIfChanged(next) {
    if (!hasFiniteValue || next !== clamped) onValueChange(next);
  }
  function quantize(raw) {
    if (!Number.isFinite(raw)) return clamped;
    const snapped = safeMin + Math.round((raw - safeMin) / safeStep) * safeStep;
    const rounded = Number(snapped.toFixed(decimals));
    return Math.max(safeMin, Math.min(safeMax, rounded));
  }
  function updateFromClientX(clientX) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const screenNorm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const norm = isNodeRtl(track) ? 1 - screenNorm : screenNorm;
    const next = quantize(safeMin + norm * span);
    emitIfChanged(next);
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
    const largeStep = Math.max(safeStep, quantize(safeMin + span * 0.1) - safeMin);
    const raw = resolveVernierKeyValue(
      event.key,
      clamped,
      safeMin,
      safeMax,
      safeStep,
      largeStep,
      isNodeRtl(trackRef.current)
    );
    if (raw === null) return;
    event.preventDefault();
    emitIfChanged(quantize(raw));
  }
  function commitDraft() {
    if (!disabled) {
      const parsed = parseVernierDraft(draft, unit);
      if (parsed !== null) emitIfChanged(quantize(parsed));
    }
    setEditing(false);
  }
  function stepBy(delta) {
    if (disabled) return;
    emitIfChanged(quantize(clamped + delta));
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-vernier", className),
      "data-disabled": disabled || void 0,
      "data-unavailable": !hasFiniteValue ? "true" : void 0,
      style: cssVars({
        "--yg-vernier-pct": `${pct}%`,
        "--yg-vernier-limit-pct": `${limitInfo.pct}%`
      }),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "yg-vernier-head", children: [
          /* @__PURE__ */ jsxs("div", { className: "yg-vernier-left", children: [
            /* @__PURE__ */ jsx("span", { id: labelId, className: "yg-vernier-label", children: label }),
            /* @__PURE__ */ jsx(
              VernierFigure,
              {
                label,
                editing,
                disabled,
                draft,
                numberDisplay,
                formatted,
                unit,
                showUnit: Boolean(hasFiniteValue && unit && !formatValue),
                inputRef: editInputRef,
                onDraftChange: setDraft,
                onStartEdit: () => {
                  if (disabled) return;
                  setDraft(hasFiniteValue ? String(clamped) : "");
                  setEditing(true);
                },
                onCommit: commitDraft,
                onCancel: () => setEditing(false)
              }
            )
          ] }),
          (status.text || showSteppers) && /* @__PURE__ */ jsxs("div", { className: "yg-vernier-right", children: [
            status.text && /* @__PURE__ */ jsx("span", { className: "yg-vernier-band", "data-breached": status.breached || void 0, children: status.text }),
            showSteppers && /* @__PURE__ */ jsx(
              VernierSteppers,
              {
                label,
                disabled,
                canDecrease,
                canIncrease,
                onDecrease: () => stepBy(-safeStep),
                onIncrease: () => stepBy(safeStep)
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: trackRef,
            role: "slider",
            tabIndex: disabled ? -1 : 0,
            className: "yg-vernier-track",
            "aria-labelledby": labelId,
            "aria-valuemin": safeMin,
            "aria-valuemax": safeMax,
            "aria-valuenow": clamped,
            "aria-valuetext": formatted,
            "aria-disabled": disabled || void 0,
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: handlePointerEnd,
            onPointerCancel: handlePointerEnd,
            onKeyDown: handleSliderKeyDown,
            children: [
              /* @__PURE__ */ jsx("div", { className: "yg-vernier-ticks", "aria-hidden": "true", children: VERNIER_TICKS.map((tick, idx) => /* @__PURE__ */ jsx(
                "span",
                {
                  className: "yg-vernier-tick",
                  "data-major": tick.major || void 0,
                  "data-passed": hasFiniteValue && tick.ratio <= ratio + 1e-3 || void 0,
                  "data-limit": idx === limitTickIndex || void 0
                },
                tick.id
              )) }),
              /* @__PURE__ */ jsx("span", { className: "yg-vernier-needle", "aria-hidden": "true" })
            ]
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "yg-vernier-bounds", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxs("span", { children: [
            safeMin,
            unit
          ] }),
          hasLimit && /* @__PURE__ */ jsxs("span", { className: "yg-vernier-limit-label", children: [
            limit,
            unit,
            " limit"
          ] }),
          /* @__PURE__ */ jsxs("span", { children: [
            safeMax,
            unit
          ] })
        ] })
      ]
    }
  );
}

export {
  CalibratedVernier
};

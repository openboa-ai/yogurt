"use client";
import {
  watchInkActivity
} from "./chunk-JQIFSRTY.js";
import {
  clearCanvas,
  cssVars,
  cx,
  isNodeRtl,
  paintBayerFill,
  playSprings,
  prefersReducedMotion,
  runCanvasSweep,
  sampleSurfaces,
  snap,
  springPreset
} from "./chunk-FVLOSTPX.js";

// packages/web/src/controls/atelier.tsx
import {
  SegmentedControl as SDKSegmentedControl,
  SegmentedControlItem as SDKSegmentedControlItem
} from "@ui-sdk/react/segmented-control";
import {
  useCallback,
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
      className: cx("yg-kinetic-glyph", className),
      viewBox: "0 0 16 16",
      width: size,
      height: size,
      fill: "none",
      "data-variant": variant,
      "data-tone": tone,
      "data-active": active || void 0,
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
        variant === "dot" && /* @__PURE__ */ jsx("circle", { className: "yg-kg-dot", cx: "8", cy: "8", r: "2.75", fill: "currentColor" }),
        variant === "one" && /* @__PURE__ */ jsx(
          "path",
          {
            className: "yg-kg-bit",
            d: "M6.2 4.6L8.4 3.2V12.8M5.8 12.8H11",
            stroke: "currentColor",
            strokeWidth: "1.6",
            strokeLinecap: "butt",
            strokeLinejoin: "miter"
          }
        ),
        variant === "zero" && /* @__PURE__ */ jsx(
          "rect",
          {
            className: "yg-kg-bit",
            x: "4.5",
            y: "3.4",
            width: "7",
            height: "9.2",
            rx: "2.6",
            stroke: "currentColor",
            strokeWidth: "1.6"
          }
        )
      ]
    }
  );
}
function CausalShutterSweepCanvas({
  mode,
  hostRef,
  contentRef,
  changedSurfaces,
  decodeText,
  onComplete
}) {
  const ref = useRef(null);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const contentEl = contentRef.current;
    const done = () => doneRef.current();
    const cancel = runCanvasSweep(canvas, mode, done, {
      hostEl: hostRef.current,
      contentEl,
      changedSurfaces,
      decodeText
    });
    const unsubscribe = contentEl && !decodeText ? watchInkActivity(contentEl, () => {
      cancel();
      done();
    }) : void 0;
    return () => {
      unsubscribe?.();
      cancel();
    };
  }, [mode, hostRef, contentRef, changedSurfaces, decodeText]);
  return /* @__PURE__ */ jsx("canvas", { ref, className: "yg-shutter-veil" });
}
function CausalShutter({
  mode = "optical",
  triggerKey = 0,
  progress = 0,
  decodeText = false,
  children,
  className
}) {
  const [sweepRun, setSweepRun] = useState({ id: 0, active: false });
  const previousKey = useRef(triggerKey);
  const hostRef = useRef(null);
  const contentRef = useRef(null);
  const bayerCanvasRef = useRef(null);
  const surfaces = useRef({ paints: /* @__PURE__ */ new Map(), changed: [] });
  const isSweepMode = mode === "optical" || mode === "dither";
  useLayoutEffect(() => {
    if (hostRef.current?.closest("[hidden]")) {
      previousKey.current = triggerKey;
      setSweepRun((prev) => prev.active ? { id: prev.id, active: false } : prev);
      return;
    }
    if (mode === "optical" && hostRef.current && !prefersReducedMotion()) {
      surfaces.current = sampleSurfaces(hostRef.current, surfaces.current.paints);
    }
    if (!isSweepMode) {
      previousKey.current = triggerKey;
      setSweepRun((prev) => prev.active ? { id: prev.id, active: false } : prev);
      return;
    }
    if (previousKey.current === triggerKey) return;
    previousKey.current = triggerKey;
    if (prefersReducedMotion()) {
      setSweepRun((prev) => prev.active ? { id: prev.id, active: false } : prev);
      return;
    }
    setSweepRun((prev) => ({ id: prev.id + 1, active: true }));
  }, [isSweepMode, triggerKey, mode]);
  const handleSweepComplete = useCallback(() => {
    setSweepRun((prev) => prev.active ? { id: prev.id, active: false } : prev);
  }, []);
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const bayerActive = mode === "bayer" && clamped > 0;
  useLayoutEffect(() => {
    const canvas = bayerCanvasRef.current;
    if (!bayerActive || !canvas) {
      clearCanvas(canvas);
      return;
    }
    paintBayerFill(canvas, clamped, "--yg-brand");
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      paintBayerFill(canvas, clamped, "--yg-brand");
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [bayerActive, clamped]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: hostRef,
      className: cx("yg-causal-shutter", className),
      "data-mode": mode,
      "data-sweeping": sweepRun.active || void 0,
      "data-bayer-active": bayerActive || void 0,
      children: [
        /* @__PURE__ */ jsx("div", { ref: contentRef, className: "yg-causal-shutter-content", children }),
        isSweepMode && sweepRun.active && /* @__PURE__ */ jsx(
          CausalShutterSweepCanvas,
          {
            mode,
            hostRef,
            contentRef,
            changedSurfaces: surfaces.current.changed,
            decodeText,
            onComplete: handleSweepComplete
          },
          sweepRun.id
        ),
        bayerActive && /* @__PURE__ */ jsx("canvas", { ref: bayerCanvasRef, className: "yg-bayer-canvas" })
      ]
    }
  );
}
function useSpringCssVar(nodeRef, varName, target, disabled = false) {
  const springRef = useRef(null);
  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    if (!springRef.current) {
      springRef.current = springPreset(target, "snappy");
      node.style.setProperty(varName, String(target));
      return;
    }
    const state = springRef.current;
    if (disabled) {
      snap(state, target);
      node.style.setProperty(varName, String(target));
      return;
    }
    state.target = target;
    return playSprings([state], () => {
      node.style.setProperty(varName, state.position.toFixed(4));
    });
  }, [nodeRef, varName, target, disabled]);
}
function BinaryGateFormInput({
  name,
  value,
  required,
  disabled,
  checked,
  onCheckedChange
}) {
  if (name === void 0 && !required) return null;
  return /* @__PURE__ */ jsx(
    "input",
    {
      type: "checkbox",
      className: "yg-sr-only",
      tabIndex: -1,
      "aria-hidden": "true",
      name,
      value: value ?? "on",
      required,
      disabled,
      checked,
      onChange: (event) => {
        if (!disabled) onCheckedChange(event.currentTarget.checked);
      }
    }
  );
}
function BinaryGate({
  id,
  label,
  name,
  value,
  checked,
  onCheckedChange,
  disabled = false,
  required,
  invalid,
  offLabel = "0",
  onLabel = "1",
  description,
  onFocus,
  onBlur,
  className
}) {
  const labelId = useId();
  const descriptionId = useId();
  const gateRef = useRef(null);
  const inlineMode = !description;
  useSpringCssVar(gateRef, "--yg-gate-x", checked ? 1 : 0, disabled);
  const formInput = /* @__PURE__ */ jsx(
    BinaryGateFormInput,
    {
      name,
      value,
      required,
      disabled,
      checked,
      onCheckedChange
    }
  );
  const gateButton = /* @__PURE__ */ jsxs(
    "button",
    {
      ref: gateRef,
      id,
      type: "button",
      role: "switch",
      className: "yg-binary-gate",
      "aria-checked": checked,
      "aria-required": required || void 0,
      "aria-invalid": invalid || void 0,
      "aria-labelledby": labelId,
      "aria-describedby": description ? descriptionId : void 0,
      disabled,
      "data-armed": checked || void 0,
      style: cssVars({ "--yg-gate-target": checked ? 1 : 0 }),
      onFocus,
      onBlur,
      onClick: () => {
        if (!disabled) onCheckedChange(!checked);
      },
      children: [
        !disabled && /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-carriage", "aria-hidden": "true" }),
        /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-slot", "data-active": !checked || void 0, children: offLabel }),
        /* @__PURE__ */ jsxs("span", { className: "yg-binary-gate-slot", "data-active": checked || void 0, children: [
          /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-dot", "aria-hidden": "true" }),
          onLabel
        ] })
      ]
    }
  );
  if (inlineMode) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cx("yg-binary-gate-unit", className),
        "data-disabled": disabled || void 0,
        "data-invalid": invalid || void 0,
        children: [
          formInput,
          gateButton,
          /* @__PURE__ */ jsx("span", { id: labelId, className: "yg-binary-gate-label", children: label })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-binary-gate-field", className),
      "data-disabled": disabled || void 0,
      "data-invalid": invalid || void 0,
      children: [
        formInput,
        /* @__PURE__ */ jsxs("div", { className: "yg-binary-gate-copy", children: [
          /* @__PURE__ */ jsx("span", { id: labelId, className: "yg-binary-gate-label", children: label }),
          /* @__PURE__ */ jsx("span", { id: descriptionId, className: "yg-help", children: description })
        ] }),
        gateButton
      ]
    }
  );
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
  disabled = false,
  fullWidth = false,
  className
}) {
  const railRef = useRef(null);
  const itemRefs = useRef([]);
  const selectedIndex = options.findIndex((item) => item.id === value);
  const activeIndex = Math.max(0, selectedIndex);
  const firstEnabledIndex = disabled ? -1 : options.findIndex((item) => !item.disabled);
  const tabStopIndex = !disabled && selectedIndex >= 0 && !options[selectedIndex]?.disabled ? selectedIndex : firstEnabledIndex;
  useSpringCssVar(railRef, "--yg-rail-x", activeIndex);
  function moveFocus(startIndex, step) {
    if (disabled || !options.length) return;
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
    if (disabled) return;
    const action = railKeyStep(event.key, isNodeRtl(event.currentTarget));
    if (!action) return;
    event.preventDefault();
    if (action === "next") moveFocus(index, 1);
    else if (action === "prev") moveFocus(index, -1);
    else if (action === "first") moveFocus(options.length - 1, 1);
    else moveFocus(0, -1);
  }
  return /* @__PURE__ */ jsxs(
    SDKSegmentedControl,
    {
      ref: railRef,
      "aria-label": label,
      value,
      disabled,
      loop: true,
      onValueChange: (next) => {
        if (!disabled && next) onValueChange(next);
      },
      className: cx("yg-coordinate-rail", className),
      "data-full": fullWidth || void 0,
      "data-disabled": disabled || void 0,
      style: cssVars({
        "--yg-rail-count": Math.max(1, options.length),
        "--yg-rail-index": activeIndex
      }),
      children: [
        /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-carriage", "aria-hidden": "true" }),
        options.map((option, index) => {
          const selected = option.id === value;
          const itemDisabled = Boolean(disabled || option.disabled);
          const code = option.index === void 0 ? String(index + 1).padStart(2, "0") : option.index;
          return /* @__PURE__ */ jsx(
            SDKSegmentedControlItem,
            {
              value: option.id,
              disabled: itemDisabled,
              render: (itemProps) => /* @__PURE__ */ jsxs(
                "button",
                {
                  ...itemProps,
                  ref: (node) => {
                    itemRefs.current[index] = node;
                  },
                  type: "button",
                  className: "yg-coordinate-rail-item",
                  disabled: itemDisabled,
                  tabIndex: index === tabStopIndex ? 0 : -1,
                  "data-selected": selected || void 0,
                  onClick: () => {
                    if (!itemDisabled) onValueChange(option.id);
                  },
                  onKeyDown: (event) => handleKeyDown(event, index),
                  children: [
                    code && /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-index", children: code }),
                    /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-label", children: option.label })
                  ]
                }
              )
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
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const span = max > min ? max - min : 1;
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = (clamped - min) / span;
  const pct = Number((ratio * 100).toFixed(3));
  const decimals = Math.min(
    15,
    Math.max(countDecimalPlaces(safeStep), countDecimalPlaces(min), countDecimalPlaces(max))
  );
  return { safeStep, span, clamped, ratio, pct, decimals };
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
  const { safeStep, span, clamped, ratio, pct, decimals } = resolveVernierGeometry(
    value,
    min,
    max,
    step
  );
  const numberDisplay = formatValue ? formatValue(clamped) : String(clamped);
  const formatted = formatValue ? numberDisplay : `${clamped}${unit ? ` ${unit}` : ""}`;
  const limitInfo = resolveLimitInfo(limit, min, max, span);
  const limitTickIndex = limitInfo.index;
  const hasLimit = limitTickIndex >= 0;
  const status = resolveVernierStatus(clamped, limit, unit, statusText);
  function quantize(raw) {
    const snapped = min + Math.round((raw - min) / safeStep) * safeStep;
    const rounded = Number(snapped.toFixed(decimals));
    return Math.max(min, Math.min(max, rounded));
  }
  function updateFromClientX(clientX) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const screenNorm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const norm = isNodeRtl(track) ? 1 - screenNorm : screenNorm;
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
      isNodeRtl(trackRef.current)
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
  function stepBy(delta) {
    if (disabled) return;
    const next = quantize(clamped + delta);
    if (next !== clamped) onValueChange(next);
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-vernier", className),
      "data-disabled": disabled || void 0,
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
                showUnit: Boolean(unit && !formatValue),
                inputRef: editInputRef,
                onDraftChange: setDraft,
                onStartEdit: () => {
                  if (disabled) return;
                  setDraft(String(clamped));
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
                canDecrease: clamped > min,
                canIncrease: clamped < max,
                onDecrease: () => stepBy(-step),
                onIncrease: () => stepBy(step)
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
              /* @__PURE__ */ jsx("div", { className: "yg-vernier-ticks", "aria-hidden": "true", children: VERNIER_TICKS.map((tick, idx) => /* @__PURE__ */ jsx(
                "span",
                {
                  className: "yg-vernier-tick",
                  "data-major": tick.major || void 0,
                  "data-passed": tick.ratio <= ratio + 1e-3 || void 0,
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
            min,
            unit
          ] }),
          hasLimit && /* @__PURE__ */ jsxs("span", { className: "yg-vernier-limit-label", children: [
            limit,
            unit,
            " limit"
          ] }),
          /* @__PURE__ */ jsxs("span", { children: [
            max,
            unit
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
  step = 1,
  onValueChange,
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
                  "aria-label": `Decrease ${label}`,
                  onClick: () => onValueChange(Math.max(0, value - step)),
                  children: "\u2212"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "yg-detent-btn",
                  "aria-label": `Increase ${label}`,
                  onClick: () => onValueChange(value + step),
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
  KineticGlyph,
  CausalShutter,
  BinaryGate,
  CoordinateRail,
  CalibratedVernier,
  GuardbandTray
};

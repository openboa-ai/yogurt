"use client";
import {
  cssVars,
  cx,
  playSprings,
  snap,
  springPreset
} from "./chunk-NB4ZIF2J.js";

// packages/web/src/controls/atelier.tsx
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from "react";

// packages/web/src/foundation/bayer-shutter.ts
var BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];
var OPTICAL_GLYPHS = [".", "+", "\u2212", "=", "\xD7", "*", "1", "0"];
var MAX_DPR = 2;
var MAX_GRID_DIM = 240;
var SWEEP_STEP_MS = 28;
var MAX_DECODE_NODES = 12;
var MAX_DECODE_CHARS = 220;
var SKIP_DECODE_TAGS = /* @__PURE__ */ new Set([
  "INPUT",
  "TEXTAREA",
  "SELECT",
  "OPTION",
  "CODE",
  "PRE",
  "SCRIPT",
  "STYLE",
  "SVG"
]);
var OPTICAL_SWEEP_MS = 260;
var DITHER_SWEEP_MS = 270;
function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function isNodeRtl(node) {
  return node !== null && typeof window !== "undefined" && typeof window.getComputedStyle === "function" && window.getComputedStyle(node).direction === "rtl";
}
function resolveCanvasTokenColor(node, tokenName) {
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return "currentColor";
  }
  const styles = window.getComputedStyle(node);
  const resolved = styles.getPropertyValue(tokenName).trim();
  return resolved || styles.color || "currentColor";
}
function bayerThreshold(row, col) {
  const rowArr = BAYER_4X4[row & 3];
  const rank = rowArr ? rowArr[col & 3] ?? 0 : 0;
  return (rank + 0.5) / 16;
}
function prepareCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, MAX_DPR);
  const pixelWidth = Math.max(1, Math.round(rect.width * dpr));
  const pixelHeight = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}
function boundedCellSize(width, height, minCell) {
  const maxSpan = Math.max(width, height);
  return Math.max(minCell, Math.ceil(maxSpan / MAX_GRID_DIM));
}
function clearCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}
function isSkippableTextParent(parent) {
  if (!parent) return true;
  if (SKIP_DECODE_TAGS.has(parent.tagName)) return true;
  return Boolean(
    parent.closest("input, textarea, select, code, pre, svg, [contenteditable='true']")
  );
}
function collectTextTargets(container) {
  if (!container || typeof document === "undefined" || typeof document.createTreeWalker !== "function") {
    return [];
  }
  const entries = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let totalChars = 0;
  let current = walker.nextNode();
  while (current && entries.length < MAX_DECODE_NODES && totalChars < MAX_DECODE_CHARS) {
    const textNode = current instanceof Text ? current : null;
    const raw = textNode?.nodeValue ?? "";
    if (textNode && raw.trim().length > 0 && !isSkippableTextParent(textNode.parentElement)) {
      entries.push({ node: textNode, original: raw, lastWritten: raw, detached: false });
      totalChars += raw.length;
    }
    current = walker.nextNode();
  }
  return entries;
}
function resolveGlyphForChar(ch, index, tick) {
  if (ch >= "0" && ch <= "9") return (tick + index & 1) === 0 ? "0" : "1";
  return OPTICAL_GLYPHS[tick * 3 + index * 5 & 7] ?? "*";
}
function buildDecodedString(original, progress, tick, rtl) {
  const len = original.length;
  if (len === 0 || progress >= 1) return original;
  const lockAt = progress * 1.18 - 0.18;
  let out = "";
  for (let i = 0; i < len; i += 1) {
    const ch = original[i] ?? "";
    if (ch <= " ") {
      out += ch;
      continue;
    }
    const norm = rtl ? 1 - i / len : i / len;
    out += norm <= lockAt ? ch : resolveGlyphForChar(ch, i, tick);
  }
  return out;
}
function applyDecodedText(entries, progress, tick, rtl) {
  for (const entry of entries) {
    if (entry.detached || !entry.node.isConnected) {
      entry.detached = true;
      continue;
    }
    if (entry.node.nodeValue !== entry.lastWritten) {
      entry.detached = true;
      continue;
    }
    const next = buildDecodedString(entry.original, progress, tick, rtl);
    entry.node.nodeValue = next;
    entry.lastWritten = next;
  }
}
function restoreDecodedText(entries) {
  for (const entry of entries) {
    if (entry.detached || !entry.node.isConnected) continue;
    if (entry.node.nodeValue === entry.lastWritten) {
      entry.node.nodeValue = entry.original;
      entry.lastWritten = entry.original;
    }
  }
}
function paintOpticalFrame(ctx, width, height, progress, color, rtl) {
  ctx.clearRect(0, 0, width, height);
  const cell = boundedCellSize(width, height, 14);
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const bandCenter = progress * 1.32 - 0.16;
  const bandHalf = 0.18;
  const fontSize = Math.max(10, Math.round(cell * 0.72));
  ctx.font = `500 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const colNorm = rtl ? 1 - c / cols : c / cols;
      const nx = colNorm * 0.88 + r / Math.max(1, rows) * 0.12;
      const dist = Math.abs(nx - bandCenter);
      if (dist > bandHalf) continue;
      const intensity = 1 - dist / bandHalf;
      if (intensity <= bayerThreshold(r, c)) continue;
      const rawIdx = Math.floor((intensity * 0.85 + (r + c & 3) * 0.08) * OPTICAL_GLYPHS.length);
      const glyph = OPTICAL_GLYPHS[Math.min(OPTICAL_GLYPHS.length - 1, Math.max(0, rawIdx))] ?? "*";
      ctx.globalAlpha = intensity * 0.78;
      ctx.fillText(glyph, c * cell + cell * 0.5, r * cell + cell * 0.52);
    }
  }
  ctx.globalAlpha = 1;
}
function paintDitherFrame(ctx, width, height, progress, color, rtl) {
  ctx.clearRect(0, 0, width, height);
  const cell = boundedCellSize(width, height, 7);
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const bandCenter = progress * 1.35 - 0.17;
  const bandHalf = 0.2;
  const dotSize = Math.max(2, cell - 2.4);
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const nx = rtl ? 1 - c / cols : c / cols;
      const dist = Math.abs(nx - bandCenter);
      if (dist > bandHalf) continue;
      const intensity = 1 - dist / bandHalf;
      if (intensity <= bayerThreshold(r, c)) continue;
      ctx.fillRect(c * cell + 1, r * cell + 1, dotSize, dotSize);
    }
  }
}
function paintBayerRow(ctx, row, cols, cell, front, rtl) {
  const y = row * cell;
  for (let c = 0; c < cols; c += 1) {
    const nx = rtl ? 1 - c / cols : c / cols;
    if (nx > front) continue;
    const edge = Math.min(1, (front - nx) / 0.22);
    if (edge >= bayerThreshold(row, c)) {
      ctx.fillRect(c * cell, y, cell, cell);
    }
  }
}
function paintBayerFill(canvas, progress, colorToken = "--yg-brand") {
  if (!canvas) return;
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  if (clamped <= 0) {
    clearCanvas(canvas);
    return;
  }
  const surface = prepareCanvas(canvas);
  if (!surface) return;
  const { ctx, width, height } = surface;
  ctx.clearRect(0, 0, width, height);
  const cell = boundedCellSize(width, height, 4);
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const rtl = isNodeRtl(canvas);
  const front = clamped * 1.18;
  ctx.fillStyle = resolveCanvasTokenColor(canvas, colorToken);
  for (let r = 0; r < rows; r += 1) {
    paintBayerRow(ctx, r, cols, cell, front, rtl);
  }
}
function paintSweepKind(canvas, kind, progress, color, rtl) {
  const surface = prepareCanvas(canvas);
  if (!surface) return;
  if (kind === "optical") {
    paintOpticalFrame(surface.ctx, surface.width, surface.height, progress, color, rtl);
  } else {
    paintDitherFrame(surface.ctx, surface.width, surface.height, progress, color, rtl);
  }
}
function runCanvasSweep(canvas, kind, onDone, options = {}) {
  const hostEl = options.hostEl ?? null;
  if (prefersReducedMotion() || typeof requestAnimationFrame === "undefined") {
    clearCanvas(canvas);
    hostEl?.style.removeProperty("--yg-shutter-progress");
    onDone();
    return () => {
    };
  }
  const duration = kind === "optical" ? OPTICAL_SWEEP_MS : DITHER_SWEEP_MS;
  const color = resolveCanvasTokenColor(canvas, kind === "optical" ? "--yg-text" : "--yg-brand");
  const rtl = isNodeRtl(canvas);
  const textTargets = options.decodeText !== false ? collectTextTargets(options.contentEl) : [];
  const startedAt = typeof performance !== "undefined" ? performance.now() : 0;
  let lastPaintAt = -SWEEP_STEP_MS;
  let tickIndex = 0;
  let rafId = 0;
  let cancelled = false;
  hostEl?.style.setProperty("--yg-shutter-progress", "0.06");
  const finalize = () => {
    clearCanvas(canvas);
    restoreDecodedText(textTargets);
    hostEl?.style.removeProperty("--yg-shutter-progress");
  };
  const tick = (now) => {
    if (cancelled) return;
    const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
    if (progress < 1 && now - lastPaintAt < SWEEP_STEP_MS) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    lastPaintAt = now;
    tickIndex += 1;
    hostEl?.style.setProperty(
      "--yg-shutter-progress",
      Math.min(1, progress * 1.08 + 0.06).toFixed(3)
    );
    paintSweepKind(canvas, kind, progress, color, rtl);
    if (textTargets.length > 0) {
      applyDecodedText(textTargets, progress, tickIndex, rtl);
    }
    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      finalize();
      onDone();
    }
  };
  rafId = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    finalize();
  };
}

// packages/web/src/controls/atelier.tsx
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
  decodeText,
  onComplete
}) {
  const ref = useRef(null);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return runCanvasSweep(canvas, mode, () => doneRef.current(), {
      hostEl: hostRef.current,
      contentEl: contentRef.current,
      decodeText
    });
  }, [mode, hostRef, contentRef, decodeText]);
  return /* @__PURE__ */ jsx("canvas", { ref, className: "yg-shutter-veil" });
}
function CausalShutter({
  mode = "optical",
  triggerKey = 0,
  progress = 0,
  decodeText = true,
  children,
  className
}) {
  const [sweepRun, setSweepRun] = useState({ id: 0, active: false });
  const previousKey = useRef(triggerKey);
  const hostRef = useRef(null);
  const contentRef = useRef(null);
  const bayerCanvasRef = useRef(null);
  const isSweepMode = mode === "optical" || mode === "dither";
  useLayoutEffect(() => {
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
  }, [isSweepMode, triggerKey]);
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
  const labelId = useId();
  const descriptionId = useId();
  const gateRef = useRef(null);
  const inlineMode = !description;
  useSpringCssVar(gateRef, "--yg-gate-x", checked ? 1 : 0, disabled);
  const gateButton = /* @__PURE__ */ jsxs(
    "button",
    {
      ref: gateRef,
      type: "button",
      role: "switch",
      className: "yg-binary-gate",
      "aria-checked": checked,
      "aria-labelledby": labelId,
      "aria-describedby": description ? descriptionId : void 0,
      disabled,
      "data-armed": checked || void 0,
      style: cssVars({ "--yg-gate-target": checked ? 1 : 0 }),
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
    return /* @__PURE__ */ jsxs("div", { className: cx("yg-binary-gate-unit", className), "data-disabled": disabled || void 0, children: [
      gateButton,
      /* @__PURE__ */ jsx("span", { id: labelId, className: "yg-binary-gate-label", children: label })
    ] });
  }
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-binary-gate-field", className), "data-disabled": disabled || void 0, children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-binary-gate-copy", children: [
      /* @__PURE__ */ jsx("span", { id: labelId, className: "yg-binary-gate-label", children: label }),
      /* @__PURE__ */ jsx("span", { id: descriptionId, className: "yg-help", children: description })
    ] }),
    gateButton
  ] });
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
  fullWidth = false,
  className
}) {
  const railRef = useRef(null);
  const itemRefs = useRef([]);
  const selectedIndex = options.findIndex((item) => item.id === value);
  const activeIndex = Math.max(0, selectedIndex);
  const firstEnabledIndex = options.findIndex((item) => !item.disabled);
  const tabStopIndex = selectedIndex >= 0 && !options[selectedIndex]?.disabled ? selectedIndex : firstEnabledIndex;
  useSpringCssVar(railRef, "--yg-rail-x", activeIndex);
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
    const action = railKeyStep(event.key, isNodeRtl(event.currentTarget));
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
      ref: railRef,
      role: "tablist",
      "aria-label": label,
      className: cx("yg-coordinate-rail", className),
      "data-full": fullWidth || void 0,
      style: cssVars({
        "--yg-rail-count": Math.max(1, options.length),
        "--yg-rail-index": activeIndex
      }),
      children: [
        /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-carriage", "aria-hidden": "true" }),
        options.map((option, index) => {
          const selected = option.id === value;
          const code = option.index === void 0 ? String(index + 1).padStart(2, "0") : option.index;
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
                code && /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-index", children: code }),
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
  const span = Math.max(step, max - min);
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = (clamped - min) / span;
  const pct = Number((ratio * 100).toFixed(3));
  const numberDisplay = formatValue ? formatValue(clamped) : String(clamped);
  const formatted = formatValue ? numberDisplay : `${clamped}${unit ? ` ${unit}` : ""}`;
  const decimals = Math.min(
    15,
    Math.max(countDecimalPlaces(step), countDecimalPlaces(min), countDecimalPlaces(max))
  );
  const limitInfo = resolveLimitInfo(limit, min, max, span);
  const limitTickIndex = limitInfo.index;
  const hasLimit = limitTickIndex >= 0;
  const status = resolveVernierStatus(clamped, limit, unit, statusText);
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
  prefersReducedMotion,
  isNodeRtl,
  clearCanvas,
  paintBayerFill,
  KineticGlyph,
  CausalShutter,
  BinaryGate,
  CoordinateRail,
  CalibratedVernier,
  GuardbandTray
};

"use client";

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
var SWEEP_STEP_MS = 20;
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
var OPTICAL_SWEEP_MS = 270;
var DITHER_SWEEP_MS = 280;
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
    if (textNode && raw.trim().length > 0 && raw.length <= MAX_DECODE_CHARS - totalChars && !isSkippableTextParent(textNode.parentElement)) {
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
function paintOpticalCell(ctx, r, c, cols, rows, cell, bandCenter, bandHalf, color, accentColor, rtl) {
  const colNorm = rtl ? 1 - c / cols : c / cols;
  const nx = colNorm * 0.88 + r / Math.max(1, rows) * 0.12;
  const dist = Math.abs(nx - bandCenter);
  if (dist > bandHalf) return;
  const intensity = 1 - dist / bandHalf;
  if (intensity <= bayerThreshold(r, c)) return;
  const rawIdx = Math.floor((intensity * 0.85 + (r + c & 3) * 0.08) * OPTICAL_GLYPHS.length);
  const glyph = OPTICAL_GLYPHS[Math.min(OPTICAL_GLYPHS.length - 1, Math.max(0, rawIdx))] ?? "*";
  const isLeadingSpark = nx > bandCenter + bandHalf * 0.35 && (r * 3 + c * 5) % 6 === 0;
  ctx.fillStyle = isLeadingSpark ? accentColor : color;
  ctx.globalAlpha = isLeadingSpark ? Math.min(0.72, intensity * 0.82) : intensity * 0.46;
  ctx.fillText(glyph, c * cell + cell * 0.5, r * cell + cell * 0.52);
}
function paintOpticalFrame(ctx, width, height, progress, color, accentColor, rtl) {
  ctx.clearRect(0, 0, width, height);
  const cell = boundedCellSize(width, height, 12);
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const eased = 1 - (1 - progress) ** 1.75;
  const bandCenter = eased * 1.3 - 0.15;
  const bandHalf = 0.15;
  const fontSize = Math.max(9, Math.round(cell * 0.68));
  ctx.font = `500 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      paintOpticalCell(ctx, r, c, cols, rows, cell, bandCenter, bandHalf, color, accentColor, rtl);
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
function paintSweepKind(canvas, kind, progress, color, accentColor, rtl) {
  const surface = prepareCanvas(canvas);
  if (!surface) return;
  if (kind === "optical") {
    paintOpticalFrame(
      surface.ctx,
      surface.width,
      surface.height,
      progress,
      color,
      accentColor,
      rtl
    );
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
  const accentColor = resolveCanvasTokenColor(canvas, "--yg-brand");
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
    paintSweepKind(canvas, kind, progress, color, accentColor, rtl);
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
var WIPE_SVG_WIDTH = 6400;
var WIPE_TILE_HEIGHT = 16;
var WIPE_CELL = 4;
var WIPE_FRONTIER_COLS = 80;
var WIPE_SOLID_EDGE = 3040;
var WIPE_EMPTY_EDGE = WIPE_SOLID_EDGE + WIPE_FRONTIER_COLS * WIPE_CELL;
var wipeMaskCache = {};
function buildBayerWipeMaskUri(direction) {
  const cached = wipeMaskCache[direction];
  if (cached) return cached;
  const parts = [
    `<svg xmlns='http://www.w3.org/2000/svg' width='${WIPE_SVG_WIDTH}' height='${WIPE_TILE_HEIGHT}' viewBox='0 0 ${WIPE_SVG_WIDTH} ${WIPE_TILE_HEIGHT}'>`
  ];
  if (direction === "ltr") {
    parts.push(
      `<rect x='0' y='0' width='${WIPE_SOLID_EDGE}' height='${WIPE_TILE_HEIGHT}' fill='#fff'/>`
    );
  } else {
    parts.push(
      `<rect x='${WIPE_EMPTY_EDGE}' y='0' width='${WIPE_SVG_WIDTH - WIPE_EMPTY_EDGE}' height='${WIPE_TILE_HEIGHT}' fill='#fff'/>`
    );
  }
  for (let col = 0; col < WIPE_FRONTIER_COLS; col += 1) {
    const t = (col + 0.5) / WIPE_FRONTIER_COLS;
    const raw = direction === "ltr" ? 1 - t : t;
    const density = raw * raw * (3 - 2 * raw);
    const cx2 = WIPE_SOLID_EDGE + col * WIPE_CELL + WIPE_CELL / 2;
    const radius = (0.85 + density * 1.35).toFixed(2);
    for (let row = 0; row < 4; row += 1) {
      if (density < bayerThreshold(row, col)) continue;
      const cy = row * WIPE_CELL + WIPE_CELL / 2;
      parts.push(`<circle cx='${cx2}' cy='${cy}' r='${radius}' fill='#fff'/>`);
    }
  }
  parts.push("</svg>");
  const uri = `url("data:image/svg+xml,${encodeURIComponent(parts.join(""))}")`;
  wipeMaskCache[direction] = uri;
  return uri;
}
function runFallbackViewportShutter(commit, durationMs) {
  if (typeof document === "undefined" || !document.body) {
    commit();
    return;
  }
  const canvas = document.createElement("canvas");
  canvas.className = "yg-viewport-shutter";
  document.body.appendChild(canvas);
  const color = resolveCanvasTokenColor(document.documentElement, "--yg-text");
  const accentColor = resolveCanvasTokenColor(document.documentElement, "--yg-brand");
  const rtl = isNodeRtl(document.documentElement);
  const startedAt = typeof performance !== "undefined" ? performance.now() : 0;
  let committed = false;
  let lastPaint = -SWEEP_STEP_MS;
  const tick = (now) => {
    const progress = Math.min(1, Math.max(0, (now - startedAt) / durationMs));
    if (!committed && progress >= 0.45) {
      committed = true;
      commit();
    }
    if (progress >= 1) {
      canvas.remove();
      return;
    }
    if (now - lastPaint >= SWEEP_STEP_MS) {
      lastPaint = now;
      paintSweepKind(canvas, "optical", progress, color, accentColor, rtl);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function getStartViewTransition() {
  if (typeof document === "undefined" || !("startViewTransition" in document)) return null;
  const candidate = Reflect.get(document, "startViewTransition");
  if (typeof candidate !== "function") return null;
  return (update) => candidate.call(document, update);
}
function runViewportShutter(commit, options = {}) {
  if (typeof document === "undefined" || typeof window === "undefined" || prefersReducedMotion()) {
    commit();
    return;
  }
  const durationMs = options.durationMs ?? 460;
  const direction = options.direction ?? "rtl";
  const startViewTransition = getStartViewTransition();
  if (!startViewTransition) {
    runFallbackViewportShutter(commit, durationMs);
    return;
  }
  const root = document.documentElement;
  const vw = Math.max(320, Math.min(WIPE_SOLID_EDGE, Math.round(window.innerWidth)));
  const fromPos = direction === "rtl" ? `${vw - WIPE_SOLID_EDGE}px 0px` : `${-WIPE_EMPTY_EDGE}px 0px`;
  const toPos = direction === "rtl" ? `${-WIPE_EMPTY_EDGE}px 0px` : `${vw - WIPE_SOLID_EDGE}px 0px`;
  root.dataset.ygViewportWipe = direction;
  root.style.setProperty("--yg-wipe-mask", buildBayerWipeMaskUri(direction));
  root.style.setProperty("--yg-wipe-from", fromPos);
  root.style.setProperty("--yg-wipe-to", toPos);
  root.style.setProperty("--yg-wipe-duration", `${durationMs}ms`);
  const clearWipeVars = () => {
    delete root.dataset.ygViewportWipe;
    root.style.removeProperty("--yg-wipe-mask");
    root.style.removeProperty("--yg-wipe-from");
    root.style.removeProperty("--yg-wipe-to");
    root.style.removeProperty("--yg-wipe-duration");
  };
  try {
    const transition = startViewTransition(() => {
      commit();
    });
    transition.finished.catch(() => {
    }).finally(clearWipeVars);
  } catch {
    clearWipeVars();
    commit();
  }
}

// packages/web/src/foundation/spring-motion.ts
var SPRING_PRESETS = {
  snappy: { stiffness: 520, damping: 38 },
  smooth: { stiffness: 320, damping: 30 },
  gentle: { stiffness: 220, damping: 26 }
};
function spring(position, stiffness, damping) {
  return { position, velocity: 0, target: position, stiffness, damping };
}
function springPreset(position, preset = "smooth") {
  const { stiffness, damping } = SPRING_PRESETS[preset];
  return spring(position, stiffness, damping);
}
function snap(s, position) {
  s.position = s.target = position;
  s.velocity = 0;
}
function advanceSprings(springs, elapsed) {
  const delta = Math.min(Math.max(0, elapsed), 1 / 30) / 4;
  let moving = false;
  for (const s of springs) {
    if (Math.abs(s.position - s.target) < 1e-3 && Math.abs(s.velocity) < 1e-3) {
      snap(s, s.target);
      continue;
    }
    for (let sample = 0; sample < 4; sample++) {
      const acceleration = s.stiffness * (s.target - s.position) - s.damping * s.velocity;
      s.velocity += acceleration * delta;
      s.position += s.velocity * delta;
    }
    moving = true;
  }
  return moving;
}
function playSprings(springs, paint) {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let last = performance.now();
  function step(time) {
    const moving = advanceSprings(springs, (time - last) / 1e3);
    last = time;
    paint();
    frame = moving ? requestAnimationFrame(step) : 0;
  }
  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const state of springs) {
      snap(state, state.target);
    }
    paint();
  }
  function change() {
    if (preference.matches) settle();
  }
  if (preference.matches) settle();
  else {
    paint();
    frame = requestAnimationFrame(step);
  }
  preference.addEventListener("change", change);
  return () => {
    cancelAnimationFrame(frame);
    preference.removeEventListener("change", change);
  };
}

// packages/web/src/foundation/foundation.tsx
import {
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  ScrollArea as SDKScrollArea
} from "@ui-sdk/react/scroll-area";
import { createElement } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function cx(...values) {
  return values.filter(Boolean).join(" ");
}
function cssVars(vars, base) {
  const merged = { ...base };
  Object.assign(merged, vars);
  return merged;
}
function normalizeDensity(density) {
  if (!density) return void 0;
  if (density === "regular") return "default";
  if (density === "spacious") return "comfortable";
  return density;
}
function Yogurt({
  appearance = "auto",
  material = "neutral",
  density = "default",
  contrast = "standard",
  marketConvention = "western",
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      ...props,
      className: cx("yg-root", className),
      "data-appearance": appearance,
      "data-material": material,
      "data-density": normalizeDensity(density),
      "data-contrast": contrast === "high" ? "high" : void 0,
      "data-market-convention": marketConvention !== "western" ? marketConvention : void 0
    }
  );
}
function Text2({
  as = "span",
  variant = "body",
  mono,
  tabular,
  className,
  ...props
}) {
  return createElement(as, {
    ...props,
    className: cx("yg-text", className),
    "data-type": variant,
    "data-mono": mono || as === "code" ? "true" : void 0,
    "data-tabular": tabular ? "true" : void 0
  });
}
function Heading({
  level = 2,
  className,
  ...props
}) {
  return createElement(`h${level}`, {
    ...props,
    "data-level": level,
    className: cx("yg-heading", className)
  });
}
function layoutStyle(gap, style) {
  return cssVars({ "--yg-gap": `var(--boa-space-${gap})` }, style);
}
function Stack({
  gap = 8,
  align,
  className,
  style,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      ...props,
      className: cx("yg-stack", className),
      "data-align": align,
      style: layoutStyle(gap, style)
    }
  );
}
function Inline({
  gap = 8,
  align,
  justify,
  wrap = true,
  className,
  style,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      ...props,
      className: cx("yg-inline", className),
      "data-align": align,
      "data-justify": justify,
      "data-wrap": wrap ? void 0 : "false",
      style: layoutStyle(gap, style)
    }
  );
}
function Grid({ gap = 12, className, style, ...props }) {
  return /* @__PURE__ */ jsx("div", { ...props, className: cx("yg-grid", className), style: layoutStyle(gap, style) });
}
function Surface({
  density = "default",
  variant,
  elevation,
  className,
  ...props
}) {
  const resolvedVariant = elevation ?? (variant === "canvas" ? "ground" : variant === "surface" ? "raised" : variant ?? "raised");
  return /* @__PURE__ */ jsx(
    "div",
    {
      ...props,
      className: cx("yg-surface", className),
      "data-density": normalizeDensity(density),
      "data-variant": resolvedVariant
    }
  );
}
function Divider({
  orientation = "horizontal",
  className
} = {}) {
  return /* @__PURE__ */ jsx(
    "hr",
    {
      className: cx("yg-divider", className),
      "data-orientation": orientation === "vertical" ? "vertical" : void 0,
      "aria-orientation": orientation === "vertical" ? "vertical" : void 0
    }
  );
}
function ScrollArea({ label, className, children, ...props }) {
  return /* @__PURE__ */ jsxs(SDKScrollArea, { ...props, className: cx("yg-scroll", className), children: [
    /* @__PURE__ */ jsx(
      ScrollAreaViewport,
      {
        className: "yg-scroll-viewport",
        role: "region",
        "aria-label": label,
        tabIndex: 0,
        children: /* @__PURE__ */ jsx(ScrollAreaContent, { className: "yg-scroll-content", children })
      }
    ),
    /* @__PURE__ */ jsx(ScrollAreaScrollbar, { className: "yg-scroll-bar", orientation: "vertical", children: /* @__PURE__ */ jsx(ScrollAreaThumb, { className: "yg-scroll-thumb" }) })
  ] });
}
var paths = {
  // Core navigation & UI
  close: "m6 6 12 12M18 6 6 18",
  check: "m5 12.5 4.2 4.2L19 7",
  search: "m16.5 16.5 4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
  down: "m6 9 6 6 6-6",
  up: "m6 15 6-6 6 6",
  next: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  copy: "M9 8h11v13H9zM15 5V3H4v13h2",
  menu: "M4 6h16M4 12h16M4 18h16",
  more: "",
  home: "M4 10.5 12 4l8 6.5v9H14v-5h-4v5H4z",
  bookmark: "M6 4h12v16l-6-4-6 4z",
  person: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 20a7 7 0 0 1 14 0",
  users: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 19v-1.2a3 3 0 0 0-2.2-2.9M16.5 4.3a3 3 0 0 1 0 5.4",
  moon: "M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5",
  sun: "M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  "arrow-up-right": "M7 17 17 7M9 7h8v8",
  send: "M12 19V5m-6 6 6-6 6 6",
  info: "M12 11v6m0-10v.1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  alert: "M12 9v4m0 4v.1M10.3 3.9 2.6 17.5A1.8 1.8 0 0 0 4.2 20h15.6a1.8 1.8 0 0 0 1.6-2.5L13.7 3.9a1.9 1.9 0 0 0-3.4 0",
  "check-circle": "m8.5 12.2 2.4 2.4 4.8-5.1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  chat: "M4 5h16v11H9l-5 4z",
  inbox: "M4 13h4.5l1.5 2.5h4l1.5-2.5H20M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  bell: "M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6M10 19a2 2 0 0 0 4 0",
  workflow: "M4 4h6v6H4zM14 14h6v6h-6zM7 10v7h7",
  calendar: "M4 6h16v14H4zM8 3v5m8-5v5M4 10h16",
  chart: "M4 5v15h16M8 15l4-5 3 2 5-6",
  "trending-up": "M3 17l6-6 4 4 8-8M15 7h6v6",
  "trending-down": "M3 7l6 6 4-4 8 8M15 17h6v-6",
  ledger: "M5 4h14v16H5zM9 8h6M9 12h6M9 16h4",
  puzzle: "M7 8h3V6a2 2 0 0 1 4 0v2h4v4h2v4h-2v4h-5v-2a2 2 0 0 0-4 0v2H5v-5h2a2 2 0 0 0 0-4H5V8z",
  sliders: "M5 4v16m7-16v16m7-16v16M3 8h4m3 8h4m3-6h4",
  settings: "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M12 3v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4",
  folder: "M3 7h7l2 2h9v11H3z",
  "folder-open": "M3 7h6l2 2h9v3H5l-2 7V7m0 12 2-7h16l-2 7z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  "file-code": "M6 3h8l4 4v14H6zM14 3v4h4M10 13l-2 2 2 2m4-4 2 2-2 2",
  "git-branch": "M6 4v12M18 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0M16 10c0 4-3 6-8 6",
  "git-diff": "M6 5v14M18 5v14M4 9h4M16 15h4M18 13v4",
  terminal: "M4 6h16v12H4zM8 10l2.5 2L8 14m4.5 0H16",
  code: "m8 8-4 4 4 4m8-8 4 4-4 4m-5 2 2-12",
  clock: "M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  play: "M7 5v14l12-7z",
  pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  refresh: "M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5",
  shield: "M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6z",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  unlock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.7-1.4",
  eye: "M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5",
  trash: "M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13",
  edit: "M4 20h4l11-11-4-4L4 16zM13.5 6.5l4 4",
  filter: "M4 6h16l-6 7v5l-4 2v-7z",
  link: "M9.5 14.5 14.5 9.5M7 12l-2 2a3.5 3.5 0 0 0 5 5l2-2M17 12l2-2a3.5 3.5 0 0 0-5-5l-2 2",
  download: "M12 4v11m-4-4 4 4 4-4M5 17v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2",
  upload: "M12 16V5m-4 4 4-4 4 4M5 17v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2",
  layers: "M12 4 3 9l9 5 9-5zM3 14l9 5 9-5",
  cpu: "M7 7h10v10H7zM9 3v4m6-4v4M9 17v4m6-4v4M3 9h4m-4 6h4M17 9h4m-4 6h4",
  database: "M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3-3.1-3-7-3-7 1.3-7 3M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
  sparkles: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  panel: "M4 5h16v14H4zM9 5v14",
  hash: "M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"
};
function Icon({
  name,
  label,
  size = 16,
  className
}) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      className: cx("yg-icon", className),
      "data-size": size,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: label ? "img" : void 0,
      "aria-label": label,
      "aria-hidden": label ? void 0 : true,
      children: name === "more" ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("circle", { cx: "5.5", cy: "12", r: "1.4", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "1.4", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ jsx("circle", { cx: "18.5", cy: "12", r: "1.4", fill: "currentColor", stroke: "none" })
      ] }) : /* @__PURE__ */ jsx("path", { d: paths[name], vectorEffect: "non-scaling-stroke" })
    }
  );
}

export {
  prefersReducedMotion,
  isNodeRtl,
  clearCanvas,
  paintBayerFill,
  runCanvasSweep,
  runViewportShutter,
  SPRING_PRESETS,
  spring,
  springPreset,
  snap,
  advanceSprings,
  playSprings,
  cx,
  cssVars,
  Yogurt,
  Text2 as Text,
  Heading,
  Stack,
  Inline,
  Grid,
  Surface,
  Divider,
  ScrollArea,
  Icon
};

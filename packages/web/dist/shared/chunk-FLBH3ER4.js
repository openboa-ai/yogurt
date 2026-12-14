"use client";

// packages/web/src/foundation/bayer.ts
var BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];
function bayerThreshold(row, col) {
  const rowArr = BAYER_4X4[row & 3];
  const rank = rowArr ? rowArr[col & 3] ?? 0 : 0;
  return (rank + 0.5) / 16;
}

// packages/web/src/foundation/motion-cells.ts
var motionCell = {
  detail: 2,
  control: 4,
  surface: 8,
  optical: 12
};
var SWEEP_DURATION_MS = 440;

// packages/web/src/foundation/optical.ts
var QUANTIZE_STEPS = 20;
var SWEEP_STEP_MS = SWEEP_DURATION_MS / QUANTIZE_STEPS;
var OPTICAL_SWEEP_GLYPHS = ["\xB7", "+", "\u2212", "=", "\xD7", "*", "1", "0"];
function f(value) {
  return value.toFixed(2);
}
function describeOpticalOperator(glyph, cx2, cy, r = 2.65) {
  const scale = r / 2.65;
  switch (glyph) {
    case "\xB7":
      return { kind: "dot", r: Number((1.9 * scale).toFixed(2)) };
    case "+":
      return {
        kind: "path",
        d: `M${f(cx2 - r)} ${f(cy)}H${f(cx2 + r)}M${f(cx2)} ${f(cy - r)}V${f(cy + r)}`,
        strokeWidth: Number((1.85 * scale).toFixed(2))
      };
    case "\u2212":
      return {
        kind: "path",
        d: `M${f(cx2 - r)} ${f(cy)}H${f(cx2 + r)}`,
        strokeWidth: Number((1.85 * scale).toFixed(2))
      };
    case "=": {
      const gap = 1.3 * scale;
      return {
        kind: "path",
        d: `M${f(cx2 - r)} ${f(cy - gap)}H${f(cx2 + r)}M${f(cx2 - r)} ${f(cy + gap)}H${f(cx2 + r)}`,
        strokeWidth: Number((1.5 * scale).toFixed(2))
      };
    }
    case "\xD7": {
      const d = r * 0.76;
      return {
        kind: "path",
        d: `M${f(cx2 - d)} ${f(cy - d)}L${f(cx2 + d)} ${f(cy + d)}M${f(cx2 + d)} ${f(cy - d)}L${f(cx2 - d)} ${f(cy + d)}`,
        strokeWidth: Number((1.85 * scale).toFixed(2))
      };
    }
    case "*": {
      const dx = r * 0.86;
      const dy = r * 0.5;
      return {
        kind: "path",
        d: `M${f(cx2)} ${f(cy - r)}V${f(cy + r)}M${f(cx2 - dx)} ${f(cy - dy)}L${f(cx2 + dx)} ${f(cy + dy)}M${f(cx2 + dx)} ${f(cy - dy)}L${f(cx2 - dx)} ${f(cy + dy)}`,
        strokeWidth: Number((1.45 * scale).toFixed(2))
      };
    }
    case "1":
      return {
        kind: "path",
        d: `M${f(cx2 - 1 * scale)} ${f(cy - r + 1 * scale)}L${f(cx2)} ${f(cy - r)}V${f(cy + r)}M${f(cx2 - 1.55 * scale)} ${f(cy + r)}H${f(cx2 + 1.55 * scale)}`,
        strokeWidth: Number((1.55 * scale).toFixed(2))
      };
    case "0": {
      const w = Number((3.6 * scale).toFixed(2));
      const h = Number((5 * scale).toFixed(2));
      return {
        kind: "rect",
        rectX: Number((cx2 - w / 2).toFixed(2)),
        rectY: Number((cy - h / 2).toFixed(2)),
        rectW: w,
        rectH: h,
        rectRx: Number((1.6 * scale).toFixed(2)),
        strokeWidth: Number((1.55 * scale).toFixed(2))
      };
    }
  }
}

// packages/web/src/foundation/bayer-shutter.ts
var MAX_DPR = 2;
var MAX_GRID_DIM = 240;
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
function prepareCanvas(canvas, rect = canvas.getBoundingClientRect()) {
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
  return { ctx, width: rect.width, height: rect.height, dpr };
}
function boundedCellSize(width, height, minCell) {
  const maxSpan = Math.max(width, height);
  return Math.max(minCell, Math.ceil(maxSpan / MAX_GRID_DIM));
}
var SHUTTER_HOST_ATTR = "data-yg-shutter";
var INK_OWNED_LIVE_ATTR = "data-yg-live-ink";
function isInsideActiveShutter(node) {
  return Boolean(node?.closest(`[${SHUTTER_HOST_ATTR}][data-sweeping]`));
}
function isInsideOpticalPanelShutter(node) {
  return Boolean(node?.closest(`[role="tabpanel"] [${SHUTTER_HOST_ATTR}="optical"]`));
}
function clearCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}
function isSkippableTextParent(parent, ownedRegion = null) {
  if (!parent) return true;
  if (SKIP_DECODE_TAGS.has(parent.tagName)) return true;
  if (parent instanceof HTMLElement && parent.isContentEditable) return true;
  return Boolean(parent.closest("input, textarea, select, code, pre, svg")) || parent.closest("[role=log], [role=status]") !== ownedRegion;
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
  return OPTICAL_SWEEP_GLYPHS[tick * 3 + index * 5 & 7] ?? "*";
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
var playingColors = /* @__PURE__ */ new WeakMap();
function visiblePaint(element, previous) {
  if (!previous) return;
  const animation = playingColors.get(previous);
  if (!animation || animation.playState === "idle" || !(animation.effect instanceof KeyframeEffect) || animation.effect.target !== element)
    return previous;
  const color = getComputedStyle(element).backgroundColor;
  animation.cancel();
  return { ...previous, color };
}
function sampleSurfaces(host, previous) {
  const paints = /* @__PURE__ */ new Map();
  const changed = [];
  const queue = [{ element: host, key: "root" }];
  for (const { element, key } of queue) {
    const style = getComputedStyle(element);
    if (style.display === "none" || element instanceof SVGElement) continue;
    const from = visiblePaint(element, previous.get(key));
    const to = { color: style.backgroundColor, image: style.backgroundImage };
    paints.set(key, to);
    if (from && (from.color !== to.color || from.image !== to.image))
      changed.push({ element, from, to });
    for (let j = 0; j < element.children.length && queue.length < 256; j++) {
      const child = element.children[j];
      if (child && !child.matches(".yg-shutter-veil")) {
        queue.push({ element: child, key: `${key}.${j}` });
      }
    }
  }
  return { paints, changed };
}
var INCOMING_INK = "yg-incoming";
var graphemes;
function slotColor(node, bounds, selection, ownedRegion) {
  const parent = node.parentElement;
  if (!parent || !node.nodeValue?.trim() || isSkippableTextParent(parent, ownedRegion)) return;
  if (parent.closest(
    '[hidden], [inert], [aria-hidden="true"], [role="alert"], .yg-sr-only, kbd, meter, progress'
  ))
    return;
  if (selection && !selection.isCollapsed && selection.containsNode(node, true)) return;
  if (parent.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false)
    return;
  const box = parent.getBoundingClientRect();
  if (box.bottom <= bounds.top || box.top >= bounds.bottom) return;
  return getComputedStyle(parent).color;
}
function measureSlot(range, bounds) {
  const rect = range.getBoundingClientRect();
  const x = rect.left + rect.width / 2 - bounds.left;
  const y = rect.top + rect.height / 2 - bounds.top;
  if (rect.width < 2 || rect.height < 4 || x < 0 || x > bounds.width || y < 0 || y > bounds.height)
    return;
  return { range, x, y, width: rect.width, height: rect.height };
}
function* visibleSlots(content, bounds, ownedRegion) {
  graphemes ??= new Intl.Segmenter(void 0, { granularity: "grapheme" });
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const selection = document.getSelection();
  let budget = 320;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const color = slotColor(node, bounds, selection, ownedRegion);
    if (!color) continue;
    const text = node.nodeValue ?? "";
    for (const { index, segment } of graphemes.segment(text)) {
      if (budget-- <= 0) return;
      if (!segment.trim()) continue;
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + segment.length);
      const slot = measureSlot(range, bounds);
      if (slot) yield { ...slot, color };
    }
  }
}
function stageInk(content, bounds, rtl) {
  if (typeof Highlight === "undefined" || !CSS.highlights || typeof Intl.Segmenter !== "function")
    return;
  const ownedRegion = content.hasAttribute(INK_OWNED_LIVE_ATTR) || content.parentElement?.hasAttribute(INK_OWNED_LIVE_ATTR) ? content.closest("[role=log], [role=status]") : null;
  const slots = Array.from(visibleSlots(content, bounds, ownedRegion));
  if (!slots.length) return;
  const left = Math.min(...slots.map((s) => s.x));
  const span = Math.max(1, Math.max(...slots.map((s) => s.x)) - left);
  const highlight = CSS.highlights.get(INCOMING_INK) ?? new Highlight();
  const keys = slots.map((slot) => {
    const x = (slot.x - left) / span;
    const along = (rtl ? 1 - x : x) * 0.86 + slot.y / bounds.height * 0.14;
    const lock = Math.round(QUANTIZE_STEPS * (0.22 + 0.6 * along + 0.14 * Math.random()));
    const seed = Math.floor(Math.random() * 8);
    const stride = 1 + 2 * Math.floor(Math.random() * 4);
    highlight.add(slot.range);
    return { ...slot, lock, seed, stride };
  }).sort((a, b) => b.lock - a.lock);
  CSS.highlights.set(INCOMING_INK, highlight);
  function release(step) {
    while (keys.length && (keys.at(-1)?.lock ?? 0) <= step) {
      const key = keys.pop();
      if (key) highlight.delete(key.range);
    }
    if (!highlight.size && CSS.highlights.get(INCOMING_INK) === highlight)
      CSS.highlights.delete(INCOMING_INK);
  }
  function paint(ctx, step) {
    release(step);
    for (const key of keys) {
      const remaining = key.lock - step;
      const turns = Math.min(remaining, 7);
      const index = (key.seed + key.stride * Math.ceil(turns / 2)) % OPTICAL_SWEEP_GLYPHS.length;
      const scale = Math.min(key.width / 7.5, key.height / 11);
      ctx.fillStyle = key.color;
      ctx.strokeStyle = key.color;
      ctx.globalAlpha = remaining > 7 ? 0.32 : 0.82;
      drawOperator(ctx, index, key.x, key.y, scale, turns % 2 === 0 ? 0.52 : 1);
    }
    ctx.globalAlpha = 1;
  }
  return { paint, clear: () => release(Infinity) };
}
function surfaceMask(content, bounds, changed) {
  if (!changed.length) return;
  const clip = new Path2D();
  for (const { element } of changed) {
    const r = element.getBoundingClientRect();
    clip.rect(r.left - bounds.left, r.top - bounds.top, r.width, r.height);
  }
  const text = new Path2D();
  const range = document.createRange();
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  let budget = 512;
  for (let node = walker.nextNode(); node && budget-- > 0; node = walker.nextNode()) {
    if (!node.nodeValue?.trim()) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      text.rect(r.left - bounds.left, r.top - bounds.top, r.width, r.height);
    }
  }
  return { clip, text };
}
function sweepCenter(progress) {
  return progress * 1.3 - 0.15;
}
function compileOperators() {
  return OPTICAL_SWEEP_GLYPHS.map((glyph) => {
    const spec = describeOpticalOperator(glyph, 0, 0, 2.3);
    if (spec.kind === "dot") {
      const path = new Path2D();
      path.arc(0, 0, spec.r, 0, Math.PI * 2);
      return { path, stroke: void 0 };
    }
    if (spec.kind === "rect") {
      const path = new Path2D();
      path.roundRect(spec.rectX, spec.rectY, spec.rectW, spec.rectH, spec.rectRx);
      return { path, stroke: spec.strokeWidth };
    }
    return { path: new Path2D(spec.d), stroke: spec.strokeWidth };
  });
}
var operators;
function paintOperator(ctx, row, col, cell, phase) {
  const index = (row * 3 + col * 5 + Math.floor(phase * 4)) % OPTICAL_SWEEP_GLYPHS.length;
  drawOperator(ctx, index, (col + 0.5) * cell, (row + 0.5) * cell);
}
function drawOperator(ctx, index, x, y, scale = 1, fold = 1) {
  operators ??= compileOperators();
  const op = operators[index];
  if (!op) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale * fold);
  if (op.stroke) {
    ctx.lineWidth = op.stroke;
    ctx.stroke(op.path);
  } else ctx.fill(op.path);
  ctx.restore();
}
function paintDitherCell(ctx, row, col, cell) {
  ctx.fillRect(col * cell + 1, row * cell + 1, cell - 2, cell - 2);
}
var sweepStyles = {
  optical: { cellSize: motionCell.optical, opacity: 0.38, draw: paintOperator },
  dither: { cellSize: motionCell.surface, opacity: 0.46, draw: paintDitherCell }
};
function paintSweep({ ctx, width, height }, kind, progress, color, rtl) {
  const { cellSize, opacity, draw } = sweepStyles[kind];
  const cell = boundedCellSize(width, height, cellSize);
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const center = sweepCenter(progress);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = color;
  ctx.strokeStyle = ctx.fillStyle;
  const direction = rtl ? -1 : 1;
  for (let r = 0; r < rows; r++) {
    const front = (center - (r + 0.5) / rows * 0.12) / 0.88;
    const middle = (rtl ? 1 - front : front) * cols;
    const radius = 0.15 / 0.88 * cols;
    const end = Math.min(cols, Math.ceil(middle + radius));
    for (let c = Math.max(0, Math.floor(middle - radius)); c < end; c++) {
      const distance = (middle - c - 0.5) / radius * direction;
      const intensity = 1 - Math.abs(distance);
      if (intensity <= bayerThreshold(r, c)) continue;
      ctx.globalAlpha = intensity * opacity;
      draw(ctx, r, c, cell, (distance + 1) / 2);
    }
  }
  ctx.globalAlpha = 1;
}
function paintBayerRow(ctx, row, cell, front, radius) {
  const y = row * cell;
  for (let c = 0; c * cell < front + radius; c += 1) {
    const x = c * cell;
    const center = x + Math.min(cell, ctx.canvas.width - x) / 2;
    const threshold = center + radius * (2 * bayerThreshold(row, c) - 1);
    if (threshold <= front) ctx.fillRect(x, y, cell, cell);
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
  const { ctx, width, height, dpr } = surface;
  const rtl = isNodeRtl(canvas);
  ctx.setTransform(rtl ? -1 : 1, 0, 0, 1, rtl ? canvas.width : 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cell = Math.max(1, Math.round(boundedCellSize(width, height, motionCell.control) * dpr));
  const rows = Math.ceil(canvas.height / cell);
  const front = clamped * canvas.width;
  const radius = Math.min(4 * cell, front, canvas.width - front);
  ctx.fillStyle = resolveCanvasTokenColor(canvas, colorToken);
  for (let r = 0; r < rows; r += 1) {
    paintBayerRow(ctx, r, cell, front, radius);
  }
}
function prepareSweep(canvas, options, kind) {
  const bounds = canvas.getBoundingClientRect();
  const top = Math.max(0, -bounds.top);
  const height = Math.min(bounds.height - top, window.innerHeight - bounds.top - top);
  if (height <= 0 || bounds.width <= 0) return null;
  const rect = new DOMRect(bounds.left, bounds.top + top, bounds.width, height);
  const surface = prepareCanvas(canvas, rect);
  if (!surface) return null;
  const content = options.contentEl;
  const hasContent = kind === "optical" && !!content;
  if (hasContent) canvas.style.inlineSize = `${canvas.offsetWidth}px`;
  canvas.style.insetBlockStart = `${top}px`;
  canvas.style.blockSize = `${height}px`;
  const background = hasContent && surfaceMask(content, rect, options.changedSurfaces ?? []);
  const ink = hasContent && !options.decodeText ? stageInk(content, rect, isNodeRtl(canvas)) : void 0;
  return { ...surface, ink, background, hasContent };
}
function settleColors(changes = []) {
  const animations = [];
  for (const { element, from, to } of changes) {
    if (from.color === to.color || !element.animate) continue;
    const animation = element.animate(
      { backgroundColor: [from.color, to.color] },
      { duration: SWEEP_DURATION_MS, easing: "ease-out" }
    );
    playingColors.set(to, animation);
    animations.push({ animation, to });
  }
  return animations;
}
function runCanvasSweep(canvas, kind, onDone, options = {}) {
  const hostEl = options.hostEl ?? null;
  if (prefersReducedMotion() || typeof requestAnimationFrame === "undefined" || window.matchMedia?.("(forced-colors: active)").matches) {
    clearCanvas(canvas);
    hostEl?.style.removeProperty("--yg-shutter-progress");
    onDone();
    return () => void 0;
  }
  const surface = prepareSweep(canvas, options, kind);
  if (!surface) {
    onDone();
    return () => void 0;
  }
  const colors = kind === "optical" ? settleColors(options.changedSurfaces) : [];
  const duration = SWEEP_DURATION_MS;
  const color = resolveCanvasTokenColor(canvas, "--yg-text");
  const rtl = isNodeRtl(canvas);
  const textTargets = options.decodeText ? collectTextTargets(options.contentEl) : [];
  const startedAt = typeof performance !== "undefined" ? performance.now() : 0;
  let lastStep = -1;
  let rafId = 0;
  let cancelled = false;
  if (kind === "dither") hostEl?.style.setProperty("--yg-shutter-progress", "-0.15");
  const finalize = () => {
    clearCanvas(canvas);
    restoreDecodedText(textTargets);
    for (const { animation, to } of colors) {
      animation.cancel();
      if (playingColors.get(to) === animation) playingColors.delete(to);
    }
    surface.ink?.clear();
    canvas.style.removeProperty("inline-size");
    canvas.style.removeProperty("inset-block-start");
    canvas.style.removeProperty("block-size");
    hostEl?.style.removeProperty("--yg-shutter-progress");
  };
  const drawFrame = (progress, step) => {
    if (!surface.hasContent) paintSweep(surface, kind, progress, color, rtl);
    else {
      const { ctx, width, height, background, ink } = surface;
      ctx.clearRect(0, 0, width, height);
      if (background) {
        ctx.save();
        ctx.clip(background.clip);
        paintSweep(surface, kind, progress, color, rtl);
        ctx.clip(background.text);
        ctx.clearRect(0, 0, width, height);
        ctx.restore();
      }
      ink?.paint(ctx, step);
    }
  };
  const tick = (now) => {
    if (cancelled) return;
    const elapsed = Math.max(0, now - startedAt);
    const step = Math.floor(elapsed / SWEEP_STEP_MS);
    if (elapsed >= duration || prefersReducedMotion() || window.matchMedia?.("(forced-colors: active)").matches) {
      finalize();
      onDone();
      return;
    }
    rafId = requestAnimationFrame(tick);
    if (step === lastStep) return;
    lastStep = step;
    const fraction = step * SWEEP_STEP_MS / duration;
    const progress = fraction + 0.5 * fraction * (1 - fraction) * (2 * fraction - 1);
    if (kind === "dither")
      hostEl?.style.setProperty("--yg-shutter-progress", sweepCenter(progress).toFixed(3));
    drawFrame(progress, step);
    if (textTargets.length > 0) {
      applyDecodedText(textTargets, progress, step, rtl);
    }
  };
  tick(startedAt);
  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    finalize();
  };
}
var WIPE_CELL = motionCell.control;
var WIPE_TILE_HEIGHT = WIPE_CELL * BAYER_4X4.length;
var WIPE_FRONTIER_COLS = 80;
var WIPE_SOLID_EDGE = 3040;
var WIPE_EMPTY_EDGE = WIPE_SOLID_EDGE + WIPE_FRONTIER_COLS * WIPE_CELL;
var WIPE_SVG_WIDTH = WIPE_SOLID_EDGE + WIPE_EMPTY_EDGE;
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
    const radius = (WIPE_CELL * (0.21 + density * 0.34)).toFixed(2);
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
var finishFallback;
function runFallbackViewportShutter(commit, durationMs, rtl) {
  if (typeof document === "undefined" || !document.body) {
    finishFallback?.();
    commit();
    return;
  }
  const canvas = document.createElement("canvas");
  canvas.className = "yg-viewport-shutter";
  document.body.appendChild(canvas);
  const color = resolveCanvasTokenColor(document.documentElement, "--yg-text");
  const startedAt = typeof performance !== "undefined" ? performance.now() : 0;
  let frame = 0;
  let committed = false;
  function apply() {
    if (committed) return;
    committed = true;
    commit();
  }
  function finish() {
    cancelAnimationFrame(frame);
    canvas.remove();
    if (finishFallback === finish) finishFallback = void 0;
    apply();
  }
  const surface = prepareCanvas(canvas);
  const safeDuration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : SWEEP_DURATION_MS;
  let lastPaint = -1;
  const tick = (now) => {
    const progress = prefersReducedMotion() ? 1 : Math.min(1, Math.max(0, (now - startedAt) / safeDuration));
    if (progress >= 1) return finish();
    if (progress >= 0.45) apply();
    if (finishFallback !== finish) return;
    const step = Math.floor((now - startedAt) / SWEEP_STEP_MS);
    if (surface && step !== lastPaint) {
      lastPaint = step;
      paintSweep(surface, "dither", progress, color, rtl);
    }
    frame = requestAnimationFrame(tick);
  };
  const previous = finishFallback;
  finishFallback = finish;
  frame = requestAnimationFrame(tick);
  previous?.();
}
function getStartViewTransition() {
  if (typeof document === "undefined" || !("startViewTransition" in document)) return null;
  const candidate = Reflect.get(document, "startViewTransition");
  if (typeof candidate !== "function") return null;
  return (update) => candidate.call(document, update);
}
var activeWipe;
function runViewportShutter(commit, options = {}) {
  if (typeof document === "undefined" || typeof window === "undefined" || prefersReducedMotion()) {
    finishFallback?.();
    commit();
    return;
  }
  const durationMs = typeof options.durationMs === "number" && Number.isFinite(options.durationMs) && options.durationMs > 0 ? options.durationMs : SWEEP_DURATION_MS;
  const direction = options.direction ?? "rtl";
  const startViewTransition = getStartViewTransition();
  if (!startViewTransition) {
    runFallbackViewportShutter(commit, durationMs, direction === "rtl");
    return;
  }
  finishFallback?.();
  const root = document.documentElement;
  const vw = Math.max(320, Math.min(WIPE_SOLID_EDGE, Math.round(window.innerWidth)));
  const fromPos = direction === "rtl" ? `${vw - WIPE_SOLID_EDGE}px 0px` : `${-WIPE_EMPTY_EDGE}px 0px`;
  const toPos = direction === "rtl" ? `${-WIPE_EMPTY_EDGE}px 0px` : `${vw - WIPE_SOLID_EDGE}px 0px`;
  const wipe = /* @__PURE__ */ Symbol();
  activeWipe = wipe;
  root.dataset.ygViewportWipe = direction;
  root.style.setProperty("--yg-wipe-mask", buildBayerWipeMaskUri(direction));
  root.style.setProperty("--yg-wipe-from", fromPos);
  root.style.setProperty("--yg-wipe-to", toPos);
  root.style.setProperty("--yg-wipe-duration", `${durationMs}ms`);
  const clearWipeVars = () => {
    if (activeWipe !== wipe) return;
    activeWipe = void 0;
    delete root.dataset.ygViewportWipe;
    root.style.removeProperty("--yg-wipe-mask");
    root.style.removeProperty("--yg-wipe-from");
    root.style.removeProperty("--yg-wipe-to");
    root.style.removeProperty("--yg-wipe-duration");
  };
  let committed = false;
  let commitError;
  let failedCommit = false;
  const commitOnce = () => {
    if (committed) return;
    committed = true;
    try {
      commit();
    } catch (error) {
      failedCommit = true;
      commitError = error;
      throw error;
    }
  };
  try {
    const transition = startViewTransition(() => {
      commitOnce();
    });
    transition.finished.catch(() => void 0).finally(clearWipeVars);
  } catch (error) {
    clearWipeVars();
    if (failedCommit) throw commitError;
    if (!committed) commitOnce();
    else throw error;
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
function isValidSpring(s) {
  return Number.isFinite(s.target) && Number.isFinite(s.position) && Number.isFinite(s.velocity) && Number.isFinite(s.stiffness) && Number.isFinite(s.damping) && s.stiffness > 0 && s.damping > 0;
}
function stepSpring(s, delta) {
  if (!isValidSpring(s)) {
    snap(s, Number.isFinite(s.target) ? s.target : 0);
    return false;
  }
  if (Math.abs(s.position - s.target) < 1e-3 && Math.abs(s.velocity) < 1e-3) {
    snap(s, s.target);
    return false;
  }
  for (let sample = 0; sample < 4; sample++) {
    const acceleration = s.stiffness * (s.target - s.position) - s.damping * s.velocity;
    s.velocity += acceleration * delta;
    s.position += s.velocity * delta;
  }
  if (!Number.isFinite(s.position) || !Number.isFinite(s.velocity)) {
    snap(s, s.target);
    return false;
  }
  return true;
}
var AXIS_SPRING_SUBSTEPS = 4;
var MAX_AXIS_STEP_DT = 0.04;
function stepDampedSpring(axis, target, stiffness, damping, dt) {
  if (!Number.isFinite(target) || !Number.isFinite(stiffness) || !Number.isFinite(damping) || !Number.isFinite(dt) || stiffness <= 0 || damping <= 0) {
    if (Number.isFinite(target)) {
      axis.x = target;
      axis.v = 0;
    }
    return;
  }
  if (!Number.isFinite(axis.x) || !Number.isFinite(axis.v)) {
    axis.x = target;
    axis.v = 0;
    return;
  }
  const clampedDt = Math.min(Math.max(0, dt), MAX_AXIS_STEP_DT);
  if (clampedDt === 0) return;
  const subDt = clampedDt / AXIS_SPRING_SUBSTEPS;
  for (let i = 0; i < AXIS_SPRING_SUBSTEPS; i += 1) {
    const force = -stiffness * (axis.x - target) - damping * axis.v;
    axis.v += force * subDt;
    axis.x += axis.v * subDt;
  }
  if (!Number.isFinite(axis.x) || !Number.isFinite(axis.v)) {
    axis.x = target;
    axis.v = 0;
  }
}
function advanceSprings(springs, elapsed) {
  const safeElapsed = Number.isFinite(elapsed) ? elapsed : 0;
  const delta = Math.min(Math.max(0, safeElapsed), 1 / 30) / 4;
  let moving = false;
  for (const s of springs) {
    if (stepSpring(s, delta)) moving = true;
  }
  return moving;
}
function playSprings(springs, paint) {
  const preference = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let frame = 0;
  let last = typeof performance !== "undefined" ? performance.now() : Date.now();
  function step(time) {
    const moving = advanceSprings(springs, (time - last) / 1e3);
    last = time;
    paint();
    frame = moving ? requestAnimationFrame(step) : 0;
  }
  function settle() {
    if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
    frame = 0;
    for (const state of springs) {
      snap(state, state.target);
    }
    paint();
  }
  function change() {
    if (preference?.matches) settle();
  }
  if (preference?.matches || typeof requestAnimationFrame !== "function") settle();
  else {
    paint();
    frame = requestAnimationFrame(step);
  }
  preference?.addEventListener("change", change);
  return () => {
    if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
    preference?.removeEventListener("change", change);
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

// packages/web/src/foundation/icons.ts
var ICON_PATHS = {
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

// packages/web/src/foundation/foundation.tsx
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
      ] }) : /* @__PURE__ */ jsx("path", { d: ICON_PATHS[name], vectorEffect: "non-scaling-stroke" })
    }
  );
}

export {
  bayerThreshold,
  motionCell,
  SWEEP_DURATION_MS,
  QUANTIZE_STEPS,
  SWEEP_STEP_MS,
  OPTICAL_SWEEP_GLYPHS,
  describeOpticalOperator,
  prefersReducedMotion,
  isNodeRtl,
  isInsideActiveShutter,
  isInsideOpticalPanelShutter,
  clearCanvas,
  sampleSurfaces,
  paintBayerFill,
  runCanvasSweep,
  runViewportShutter,
  SPRING_PRESETS,
  spring,
  springPreset,
  snap,
  stepDampedSpring,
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

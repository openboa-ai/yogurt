import { BAYER_4X4, bayerThreshold } from "./bayer.js";
import { motionCell } from "./motion-cells.js";
import {
  describeOpticalOperator,
  OPTICAL_SWEEP_GLYPHS,
  QUANTIZE_STEPS,
  SWEEP_DURATION_MS,
  SWEEP_STEP_MS,
} from "./optical.js";

const MAX_DPR = 2;
const MAX_GRID_DIM = 240;
const MAX_DECODE_NODES = 12;
const MAX_DECODE_CHARS = 220;
const SKIP_DECODE_TAGS = new Set([
  "INPUT",
  "TEXTAREA",
  "SELECT",
  "OPTION",
  "CODE",
  "PRE",
  "SCRIPT",
  "STYLE",
  "SVG",
]);

export type CanvasSweepKind = "optical" | "dither";

interface Paint {
  readonly color: string;
  readonly image: string;
  readonly words: ReadonlyMap<number, string>;
}
interface SurfaceChange {
  readonly element: Element;
  readonly from: Paint;
  readonly to: Paint;
}

export interface CanvasSweepOptions {
  readonly hostEl?: HTMLElement | null;
  readonly contentEl?: HTMLElement | null;
  readonly changedSurfaces?: readonly SurfaceChange[];
  readonly previousText?: WeakMap<Node, string>;
  readonly decodeText?: boolean;
}

interface DecodedTextEntry {
  readonly node: Text;
  readonly original: string;
  lastWritten: string;
  detached: boolean;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function isNodeRtl(node: Element | null): boolean {
  return (
    node !== null &&
    typeof window !== "undefined" &&
    typeof window.getComputedStyle === "function" &&
    window.getComputedStyle(node).direction === "rtl"
  );
}

export function resolveCanvasTokenColor(node: Element, tokenName: string): string {
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return "currentColor";
  }
  const styles = window.getComputedStyle(node);
  const resolved = styles.getPropertyValue(tokenName).trim();
  return resolved || styles.color || "currentColor";
}

function prepareCanvas(canvas: HTMLCanvasElement, rect = canvas.getBoundingClientRect()) {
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

function boundedCellSize(width: number, height: number, minCell: number): number {
  const maxSpan = Math.max(width, height);
  return Math.max(minCell, Math.ceil(maxSpan / MAX_GRID_DIM));
}

export const SHUTTER_HOST_ATTR = "data-yg-shutter";
export const INK_OWNED_LIVE_ATTR = "data-yg-live-ink";

export function isInsideActiveShutter(node: Element | null | undefined): boolean {
  return Boolean(node?.closest(`[${SHUTTER_HOST_ATTR}][data-sweeping]`));
}

export function isInsideOpticalPanelShutter(node: Element | null | undefined): boolean {
  return Boolean(node?.closest(`[role="tabpanel"] [${SHUTTER_HOST_ATTR}="optical"]`));
}

export function clearCanvas(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function isSkippableTextParent(
  parent: Element | null,
  ownedRegion: Element | null = null,
): boolean {
  if (!parent) return true;
  if (SKIP_DECODE_TAGS.has(parent.tagName)) return true;
  if (parent instanceof HTMLElement && parent.isContentEditable) return true;
  return (
    Boolean(parent.closest("input, textarea, select, code, pre, svg")) ||
    parent.closest("[role=log], [role=status]") !== ownedRegion
  );
}

function collectTextTargets(container: HTMLElement | null | undefined): DecodedTextEntry[] {
  if (
    !container ||
    typeof document === "undefined" ||
    typeof document.createTreeWalker !== "function"
  ) {
    return [];
  }
  const entries: DecodedTextEntry[] = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let totalChars = 0;
  let current = walker.nextNode();
  while (current && entries.length < MAX_DECODE_NODES && totalChars < MAX_DECODE_CHARS) {
    const textNode = current instanceof Text ? current : null;
    const raw = textNode?.nodeValue ?? "";
    if (
      textNode &&
      raw.trim().length > 0 &&
      raw.length <= MAX_DECODE_CHARS - totalChars &&
      !isSkippableTextParent(textNode.parentElement)
    ) {
      entries.push({ node: textNode, original: raw, lastWritten: raw, detached: false });
      totalChars += raw.length;
    }
    current = walker.nextNode();
  }
  return entries;
}

function resolveGlyphForChar(ch: string, index: number, tick: number): string {
  if (ch >= "0" && ch <= "9") return ((tick + index) & 1) === 0 ? "0" : "1";
  return OPTICAL_SWEEP_GLYPHS[(tick * 3 + index * 5) & 7] ?? "*";
}

function buildDecodedString(
  original: string,
  progress: number,
  tick: number,
  rtl: boolean,
): string {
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

function applyDecodedText(
  entries: readonly DecodedTextEntry[],
  progress: number,
  tick: number,
  rtl: boolean,
): void {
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

function restoreDecodedText(entries: readonly DecodedTextEntry[]): void {
  for (const entry of entries) {
    if (entry.detached || !entry.node.isConnected) continue;
    if (entry.node.nodeValue === entry.lastWritten) {
      entry.node.nodeValue = entry.original;
      entry.lastWritten = entry.original;
    }
  }
}

// The prior sample owns its color animation. A reversal must start at the
// visible color and read the next committed color without that animation.
const playingColors = new WeakMap<Paint, Animation>();

function visiblePaint(element: Element, previous: Paint | undefined) {
  if (!previous) return;
  const animation = playingColors.get(previous);
  if (
    !animation ||
    animation.playState === "idle" ||
    !(animation.effect instanceof KeyframeEffect) ||
    animation.effect.target !== element
  )
    return previous;
  const color = getComputedStyle(element).backgroundColor;
  animation.cancel();
  return { ...previous, color };
}

// A background belongs to an optical reveal only when its paint changes.
// Compare bounded, local paint samples at commits, never in the frame loop.
export function sampleSurfaces(host: HTMLElement, previous: ReadonlyMap<string, Paint>) {
  const paints = new Map<string, Paint>();
  const previousText = new WeakMap<Node, string>();
  const changed: SurfaceChange[] = [];
  const queue: Array<{ element: Element; key: string }> = [{ element: host, key: "root" }];
  for (const { element, key } of queue) {
    const style = getComputedStyle(element);
    if (style.display === "none" || element instanceof SVGElement) continue;
    const from = visiblePaint(element, previous.get(key));
    // Retained tabs can show different nodes at the same visual slot. Match
    // direct text only, never a parent's concatenated label or a global string.
    const words = new Map<number, string>();
    element.childNodes.forEach((node, index) => {
      if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue?.trim()) return;
      words.set(index, node.nodeValue);
      const prior = from?.words.get(index);
      if (prior !== undefined) previousText.set(node, prior);
    });
    const to = { color: style.backgroundColor, image: style.backgroundImage, words };
    paints.set(key, to);
    if (from && (from.color !== to.color || from.image !== to.image))
      changed.push({ element, from, to });
    for (let j = 0; j < element.children.length && queue.length < 256; j++) {
      const child = element.children[j];
      if (child && !child.matches(".yg-shutter-veil")) {
        queue.push({ element: child, key: `${key}.${j}:${child.localName}` });
      }
    }
  }
  return { paints, changed, previousText };
}

// Each sweep owns only its own ranges. The actual text, inline styles,
// selection, accessible name and line breaks stay intact throughout.
const INCOMING_INK = "yg-incoming";
let graphemes: Intl.Segmenter | undefined;

function slotColor(
  node: Node,
  bounds: DOMRect,
  selection: Selection | null,
  ownedRegion: Element | null,
  previousText?: WeakMap<Node, string>,
) {
  if (previousText?.get(node) === node.nodeValue) return;
  const parent = node.parentElement;
  if (!parent || !node.nodeValue?.trim() || isSkippableTextParent(parent, ownedRegion)) return;
  if (
    parent.closest(
      '[hidden], [inert], [aria-hidden="true"], [role="alert"], .yg-sr-only, kbd, meter, progress',
    )
  )
    return;
  if (selection && !selection.isCollapsed && selection.containsNode(node, true)) return;
  if (parent.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false)
    return;
  const box = parent.getBoundingClientRect();
  if (box.bottom <= bounds.top || box.top >= bounds.bottom) return;
  return getComputedStyle(parent).color;
}

function measureSlot(node: Node, index: number, length: number, bounds: DOMRect) {
  const range = document.createRange();
  range.setStart(node, index);
  range.setEnd(node, index + length);
  const rect = range.getBoundingClientRect();
  const x = rect.left + rect.width / 2 - bounds.left;
  const y = rect.top + rect.height / 2 - bounds.top;
  if (rect.width < 2 || rect.height < 4 || x < 0 || x > bounds.width || y < 0 || y > bounds.height)
    return;
  return { range, x, y, width: rect.width, height: rect.height };
}

// A change of grouping or precision needs the whole new run.
function comparableNumber(text: string, prior?: string) {
  if (prior?.length !== text.length || !/\p{Nd}/u.test(text) || /\p{L}/u.test(text + prior)) return;
  const shape = (value: string) => value.replace(/\p{Nd}/gu, "#");
  return shape(text) === shape(prior) ? prior : undefined;
}

function* visibleSlots(
  content: HTMLElement,
  bounds: DOMRect,
  ownedRegion: Element | null,
  previousText?: WeakMap<Node, string>,
) {
  graphemes ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const selection = document.getSelection();
  let budget = 320;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const color = slotColor(node, bounds, selection, ownedRegion, previousText);
    if (!color) continue;
    const text = String(node.nodeValue);
    const prior = comparableNumber(text, previousText?.get(node));
    for (const { index, segment } of graphemes.segment(text)) {
      if (budget-- <= 0) return;
      if (!segment.trim() || prior?.startsWith(segment, index)) continue;
      const slot = measureSlot(node, index, segment.length, bounds);
      if (slot) yield { ...slot, color };
    }
  }
}

// A sibling can clear the registry in a gap between this sweep's glyphs.
// Join the live highlight on each beat so later ranges remain visible to CSS.
function incomingInk() {
  const current = CSS.highlights.get(INCOMING_INK);
  if (current) return current;
  const highlight = new Highlight();
  CSS.highlights.set(INCOMING_INK, highlight);
  return highlight;
}

function stageInk(
  content: HTMLElement,
  bounds: DOMRect,
  rtl: boolean,
  previousText?: WeakMap<Node, string>,
) {
  if (typeof Highlight === "undefined" || !CSS.highlights || typeof Intl.Segmenter !== "function")
    return;
  // Only the component updating its own label can mask live text. Parent
  // sweeps skip nested live regions. Never rewrite an announcement in the DOM.
  const ownedRegion =
    content.hasAttribute(INK_OWNED_LIVE_ATTR) ||
    content.parentElement?.hasAttribute(INK_OWNED_LIVE_ATTR)
      ? content.closest("[role=log], [role=status]")
      : null;
  const slots = Array.from(visibleSlots(content, bounds, ownedRegion, previousText));
  if (!slots.length) return;
  const left = Math.min(...slots.map((s) => s.x));
  const span = Math.max(1, Math.max(...slots.map((s) => s.x)) - left);
  // Sample only at the start. A skipped frame jumps to the same slot phase.
  const keys = slots
    .map((slot, index) => {
      const x = (slot.x - left) / span;
      const row = Math.floor(slot.y / motionCell.optical);
      const rank = bayerThreshold(row, index);
      const along = (rtl ? 1 - x : x) * 0.8 + (slot.y / bounds.height) * 0.2;
      const lock = Math.round(QUANTIZE_STEPS * (0.18 + 0.54 * along + 0.08 * rank));
      const seed = (row + index * 3) % OPTICAL_SWEEP_GLYPHS.length;
      return { ...slot, lock, seed };
    })
    .sort((a, b) => b.lock - a.lock);
  // The front is a short band. Incoming words elsewhere remain readable.
  const beats = 5;
  const delay = Math.max(0, (keys.at(-1)?.lock ?? 0) - beats);
  for (const key of keys) key.lock -= delay;

  function release(step: number) {
    const highlight = CSS.highlights.get(INCOMING_INK);
    while (keys.length && (keys.at(-1)?.lock ?? 0) <= step) {
      const key = keys.pop();
      if (key) highlight?.delete(key.range);
    }
    if (!keys.length && highlight?.size === 0) CSS.highlights.delete(INCOMING_INK);
  }
  function paint(ctx: CanvasRenderingContext2D, step: number) {
    release(step);
    let highlight: Highlight | undefined;
    for (const key of keys) {
      const turns = key.lock - step;
      if (turns > beats) continue;
      highlight ??= incomingInk();
      if (!highlight.has(key.range)) highlight.add(key.range);
      const index = (key.seed + Math.ceil(turns / 2)) % OPTICAL_SWEEP_GLYPHS.length;
      const scale = Math.min(key.width / 7.5, key.height / 11);
      ctx.fillStyle = key.color;
      ctx.strokeStyle = key.color;
      ctx.globalAlpha = turns === beats ? 0.35 : 0.68;
      // Compress on the beat, then open the next face in the same advance.
      drawOperator(ctx, index, key.x, key.y, scale, turns % 2 === 0 ? 0.52 : 1);
    }

    ctx.globalAlpha = 1;
  }
  return { paint, clear: () => release(Infinity) };
}

// Background motion is independent of letter replacement. Clear its ink under
// every text run so the final letters can never acquire a second foreground.
function surfaceMask(content: HTMLElement, bounds: DOMRect, changed: readonly SurfaceChange[]) {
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

type Surface = NonNullable<ReturnType<typeof prepareCanvas>>;

function sweepCenter(progress: number) {
  return progress * 1.3 - 0.15;
}

// Compile the same vector operators used in the mark once per realm.
// Deferring construction also keeps the module safe to load on a server.
function compileOperators() {
  return OPTICAL_SWEEP_GLYPHS.map((glyph) => {
    const spec = describeOpticalOperator(glyph, 0, 0, 2.3);
    if (spec.kind === "dot") {
      const path = new Path2D();
      path.arc(0, 0, spec.r, 0, Math.PI * 2);
      return { path, stroke: undefined };
    }
    if (spec.kind === "rect") {
      const path = new Path2D();
      path.roundRect(spec.rectX, spec.rectY, spec.rectW, spec.rectH, spec.rectRx);
      return { path, stroke: spec.strokeWidth };
    }
    return { path: new Path2D(spec.d), stroke: spec.strokeWidth };
  });
}

let operators: ReturnType<typeof compileOperators> | undefined;

function paintOperator(
  ctx: CanvasRenderingContext2D,
  row: number,
  col: number,
  cell: number,
  phase: number,
) {
  const index = (row * 3 + col * 5 + Math.floor(phase * 4)) % OPTICAL_SWEEP_GLYPHS.length;
  drawOperator(ctx, index, (col + 0.5) * cell, (row + 0.5) * cell);
}

function drawOperator(
  ctx: CanvasRenderingContext2D,
  index: number,
  x: number,
  y: number,
  scale = 1,
  fold = 1,
) {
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

function paintDitherCell(ctx: CanvasRenderingContext2D, row: number, col: number, cell: number) {
  ctx.fillRect(col * cell + 1, row * cell + 1, cell - 2, cell - 2);
}

const sweepStyles = {
  optical: { cellSize: motionCell.optical, opacity: 0.24, draw: paintOperator },
  dither: { cellSize: motionCell.surface, opacity: 0.3, draw: paintDitherCell },
};

function paintSweep(
  { ctx, width, height }: Surface,
  kind: CanvasSweepKind,
  progress: number,
  color: string,
  rtl: boolean,
): void {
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
    const front = (center - ((r + 0.5) / rows) * 0.12) / 0.88;
    const middle = (rtl ? 1 - front : front) * cols;
    const radius = (0.15 / 0.88) * cols;
    const end = Math.min(cols, Math.ceil(middle + radius));
    for (let c = Math.max(0, Math.floor(middle - radius)); c < end; c++) {
      const distance = ((middle - c - 0.5) / radius) * direction;
      const intensity = 1 - Math.abs(distance);
      if (intensity <= bayerThreshold(r, c)) continue;
      ctx.globalAlpha = intensity * opacity;
      draw(ctx, r, c, cell, (distance + 1) / 2);
    }
  }
  ctx.globalAlpha = 1;
}

function paintBayerRow(
  ctx: CanvasRenderingContext2D,
  row: number,
  cell: number,
  front: number,
  radius: number,
): void {
  const y = row * cell;
  for (let c = 0; c * cell < front + radius; c += 1) {
    const x = c * cell;
    const center = x + Math.min(cell, ctx.canvas.width - x) / 2;
    const threshold = center + radius * (2 * bayerThreshold(row, c) - 1);
    if (threshold <= front) ctx.fillRect(x, y, cell, cell);
  }
}

export function paintBayerFill(
  canvas: HTMLCanvasElement | null,
  progress: number,
  colorToken = "--yg-brand",
): void {
  if (!canvas) return;
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  if (clamped <= 0) {
    clearCanvas(canvas);
    return;
  }
  const surface = prepareCanvas(canvas);
  if (!surface) return;
  const { ctx, width, height, dpr } = surface;
  // Mirror the backing pixels, including a partial last cell. The same
  // ranks must light and drain in both reading directions.
  const rtl = isNodeRtl(canvas);
  ctx.setTransform(rtl ? -1 : 1, 0, 0, 1, rtl ? canvas.width : 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cell = Math.max(1, Math.round(boundedCellSize(width, height, motionCell.control) * dpr));
  const rows = Math.ceil(canvas.height / cell);
  const front = clamped * canvas.width;
  // Center on the reported progress and collapse the edge at both ends.
  const radius = Math.min(4 * cell, front, canvas.width - front);

  ctx.fillStyle = resolveCanvasTokenColor(canvas, colorToken);
  for (let r = 0; r < rows; r += 1) {
    paintBayerRow(ctx, r, cell, front, radius);
  }
}

// Keep the backing store within the viewport even on long, scrollable routes.
function prepareSweep(
  canvas: HTMLCanvasElement,
  options: CanvasSweepOptions,
  kind: CanvasSweepKind,
) {
  const bounds = canvas.getBoundingClientRect();
  const top = Math.max(0, -bounds.top);
  const height = Math.min(bounds.height - top, window.innerHeight - bounds.top - top);
  if (height <= 0 || bounds.width <= 0) return null;
  const rect = new DOMRect(bounds.left, bounds.top + top, bounds.width, height);
  const surface = prepareCanvas(canvas, rect);
  if (!surface) return null;
  const content = options.contentEl;
  const hasContent = kind === "optical" && !!content;
  // Keep the backing pixels at their measured advance while the menu widens.
  if (hasContent) canvas.style.inlineSize = `${canvas.offsetWidth}px`;
  canvas.style.insetBlockStart = `${top}px`;
  canvas.style.blockSize = `${height}px`;
  const background = hasContent && surfaceMask(content, rect, options.changedSurfaces ?? []);
  const ink =
    hasContent && !options.decodeText
      ? stageInk(content, rect, isNodeRtl(canvas), options.previousText)
      : undefined;
  if (hasContent && !ink && !background && !options.decodeText) return null;
  return { ...surface, ink, background, hasContent };
}

function settleColors(changes: readonly SurfaceChange[] = []) {
  const animations = [];
  for (const { element, from, to } of changes) {
    if (from.color === to.color || !element.animate) continue;
    const animation = element.animate(
      { backgroundColor: [from.color, to.color] },
      { duration: SWEEP_DURATION_MS, easing: "ease-out" },
    );
    playingColors.set(to, animation);
    animations.push({ animation, to });
  }
  return animations;
}

export function runCanvasSweep(
  canvas: HTMLCanvasElement,
  kind: CanvasSweepKind,
  onDone: () => void,
  options: CanvasSweepOptions = {},
): () => void {
  const hostEl = options.hostEl ?? null;
  if (
    prefersReducedMotion() ||
    typeof requestAnimationFrame === "undefined" ||
    window.matchMedia?.("(forced-colors: active)").matches
  ) {
    clearCanvas(canvas);
    hostEl?.style.removeProperty("--yg-shutter-progress");
    onDone();
    return () => undefined;
  }

  const surface = prepareSweep(canvas, options, kind);
  if (!surface) {
    onDone();
    return () => undefined;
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

  const drawFrame = (progress: number, step: number) => {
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

  const tick = (now: number) => {
    if (cancelled) return;
    const elapsed = Math.max(0, now - startedAt);
    const step = Math.floor(elapsed / SWEEP_STEP_MS);
    if (
      elapsed >= duration ||
      prefersReducedMotion() ||
      window.matchMedia?.("(forced-colors: active)").matches
    ) {
      finalize();
      onDone();
      return;
    }
    rafId = requestAnimationFrame(tick);
    if (step === lastStep) return;
    lastStep = step;
    const fraction = (step * SWEEP_STEP_MS) / duration;
    const progress = fraction + 0.5 * fraction * (1 - fraction) * (2 * fraction - 1);
    if (kind === "dither")
      hostEl?.style.setProperty("--yg-shutter-progress", sweepCenter(progress).toFixed(3));
    drawFrame(progress, step);
    if (textTargets.length > 0) {
      applyDecodedText(textTargets, progress, step, rtl);
    }
  };

  // Register the replacement and paint it in one frame.
  tick(startedAt);
  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    finalize();
  };
}

export interface ViewportShutterOptions {
  readonly direction?: "ltr" | "rtl";
  readonly durationMs?: number;
}

const WIPE_CELL = motionCell.control;
const WIPE_TILE_HEIGHT = WIPE_CELL * BAYER_4X4.length;
const WIPE_FRONTIER_COLS = 80;
const WIPE_SOLID_EDGE = 3040;
const WIPE_EMPTY_EDGE = WIPE_SOLID_EDGE + WIPE_FRONTIER_COLS * WIPE_CELL;
const WIPE_SVG_WIDTH = WIPE_SOLID_EDGE + WIPE_EMPTY_EDGE;
const wipeMaskCache: Partial<Record<"ltr" | "rtl", string>> = {};

function buildBayerWipeMaskUri(direction: "ltr" | "rtl"): string {
  const cached = wipeMaskCache[direction];
  if (cached) return cached;
  const parts: string[] = [
    `<svg xmlns='http://www.w3.org/2000/svg' width='${WIPE_SVG_WIDTH}' height='${WIPE_TILE_HEIGHT}' viewBox='0 0 ${WIPE_SVG_WIDTH} ${WIPE_TILE_HEIGHT}'>`,
  ];
  if (direction === "ltr") {
    parts.push(
      `<rect x='0' y='0' width='${WIPE_SOLID_EDGE}' height='${WIPE_TILE_HEIGHT}' fill='#fff'/>`,
    );
  } else {
    parts.push(
      `<rect x='${WIPE_EMPTY_EDGE}' y='0' width='${WIPE_SVG_WIDTH - WIPE_EMPTY_EDGE}' height='${WIPE_TILE_HEIGHT}' fill='#fff'/>`,
    );
  }
  for (let col = 0; col < WIPE_FRONTIER_COLS; col += 1) {
    const t = (col + 0.5) / WIPE_FRONTIER_COLS;
    const raw = direction === "ltr" ? 1 - t : t;
    const density = raw * raw * (3 - 2 * raw);
    const cx = WIPE_SOLID_EDGE + col * WIPE_CELL + WIPE_CELL / 2;
    const radius = (WIPE_CELL * (0.21 + density * 0.34)).toFixed(2);
    for (let row = 0; row < 4; row += 1) {
      if (density < bayerThreshold(row, col)) continue;
      const cy = row * WIPE_CELL + WIPE_CELL / 2;
      parts.push(`<circle cx='${cx}' cy='${cy}' r='${radius}' fill='#fff'/>`);
    }
  }
  parts.push("</svg>");
  const uri = `url("data:image/svg+xml,${encodeURIComponent(parts.join(""))}")`;
  wipeMaskCache[direction] = uri;
  return uri;
}

// Finish a pending change in input order before a new wipe can own the viewport.
let finishFallback: (() => void) | undefined;

function runFallbackViewportShutter(commit: () => void, durationMs: number, rtl: boolean): void {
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
    if (finishFallback === finish) finishFallback = undefined;
    apply();
  }
  const surface = prepareCanvas(canvas);
  const safeDuration =
    Number.isFinite(durationMs) && durationMs > 0 ? durationMs : SWEEP_DURATION_MS;
  let lastPaint = -1;
  const tick = (now: number) => {
    const progress = prefersReducedMotion()
      ? 1
      : Math.min(1, Math.max(0, (now - startedAt) / safeDuration));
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
  // A displaced callback can synchronously request another change. Give
  // that request a complete, cancellable owner before invoking the callback.
  const previous = finishFallback;
  finishFallback = finish;
  frame = requestAnimationFrame(tick);
  previous?.();
}

interface ViewTransitionLike {
  readonly finished: Promise<void>;
}

function getStartViewTransition(): ((update: () => void) => ViewTransitionLike) | null {
  if (typeof document === "undefined" || !("startViewTransition" in document)) return null;
  const candidate = Reflect.get(document, "startViewTransition");
  if (typeof candidate !== "function") return null;
  return (update: () => void) => candidate.call(document, update);
}

let activeWipe: symbol | undefined;

export function runViewportShutter(commit: () => void, options: ViewportShutterOptions = {}): void {
  if (typeof document === "undefined" || typeof window === "undefined" || prefersReducedMotion()) {
    finishFallback?.();
    commit();
    return;
  }
  const durationMs =
    typeof options.durationMs === "number" &&
    Number.isFinite(options.durationMs) &&
    options.durationMs > 0
      ? options.durationMs
      : SWEEP_DURATION_MS;
  const direction = options.direction ?? "rtl";
  const startViewTransition = getStartViewTransition();
  if (!startViewTransition) {
    runFallbackViewportShutter(commit, durationMs, direction === "rtl");
    return;
  }
  finishFallback?.();
  const root = document.documentElement;
  const vw = Math.max(320, Math.min(WIPE_SOLID_EDGE, Math.round(window.innerWidth)));
  const fromPos =
    direction === "rtl" ? `${vw - WIPE_SOLID_EDGE}px 0px` : `${-WIPE_EMPTY_EDGE}px 0px`;
  const toPos = direction === "rtl" ? `${-WIPE_EMPTY_EDGE}px 0px` : `${vw - WIPE_SOLID_EDGE}px 0px`;

  const wipe = Symbol();
  activeWipe = wipe;
  root.dataset.ygViewportWipe = direction;
  root.style.setProperty("--yg-wipe-mask", buildBayerWipeMaskUri(direction));
  root.style.setProperty("--yg-wipe-from", fromPos);
  root.style.setProperty("--yg-wipe-to", toPos);
  root.style.setProperty("--yg-wipe-duration", `${durationMs}ms`);

  const clearWipeVars = () => {
    // A skipped transition may finish after the next one has claimed the root.
    if (activeWipe !== wipe) return;
    activeWipe = undefined;
    delete root.dataset.ygViewportWipe;
    root.style.removeProperty("--yg-wipe-mask");
    root.style.removeProperty("--yg-wipe-from");
    root.style.removeProperty("--yg-wipe-to");
    root.style.removeProperty("--yg-wipe-duration");
  };

  let committed = false;
  let commitError: unknown;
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
    transition.finished.catch(() => undefined).finally(clearWipeVars);
  } catch (error) {
    clearWipeVars();
    if (failedCommit) throw commitError;
    if (!committed) commitOnce();
    else throw error;
  }
}

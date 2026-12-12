export const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const OPTICAL_GLYPHS = [".", "+", "\u2212", "=", "\u00d7", "*", "1", "0"] as const;
const MAX_DPR = 2;
const MAX_GRID_DIM = 240;
const SWEEP_STEP_MS = 20;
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
export const OPTICAL_SWEEP_MS = 270;
export const DITHER_SWEEP_MS = 280;

export type CanvasSweepKind = "optical" | "dither";

export interface CanvasSweepOptions {
  readonly hostEl?: HTMLElement | null;
  readonly contentEl?: HTMLElement | null;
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

function bayerThreshold(row: number, col: number): number {
  const rowArr = BAYER_4X4[row & 3];
  const rank = rowArr ? (rowArr[col & 3] ?? 0) : 0;
  return (rank + 0.5) / 16;
}

function prepareCanvas(canvas: HTMLCanvasElement): {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
} | null {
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

function boundedCellSize(width: number, height: number, minCell: number): number {
  const maxSpan = Math.max(width, height);
  return Math.max(minCell, Math.ceil(maxSpan / MAX_GRID_DIM));
}

export function clearCanvas(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function isSkippableTextParent(parent: Element | null): boolean {
  if (!parent) return true;
  if (SKIP_DECODE_TAGS.has(parent.tagName)) return true;
  return Boolean(
    parent.closest("input, textarea, select, code, pre, svg, [contenteditable='true']"),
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
  return OPTICAL_GLYPHS[(tick * 3 + index * 5) & 7] ?? "*";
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

function paintOpticalCell(
  ctx: CanvasRenderingContext2D,
  r: number,
  c: number,
  cols: number,
  rows: number,
  cell: number,
  bandCenter: number,
  bandHalf: number,
  color: string,
  accentColor: string,
  rtl: boolean,
): void {
  const colNorm = rtl ? 1 - c / cols : c / cols;
  const nx = colNorm * 0.88 + (r / Math.max(1, rows)) * 0.12;
  const dist = Math.abs(nx - bandCenter);
  if (dist > bandHalf) return;
  const intensity = 1 - dist / bandHalf;
  if (intensity <= bayerThreshold(r, c)) return;
  const rawIdx = Math.floor((intensity * 0.85 + ((r + c) & 3) * 0.08) * OPTICAL_GLYPHS.length);
  const glyph = OPTICAL_GLYPHS[Math.min(OPTICAL_GLYPHS.length - 1, Math.max(0, rawIdx))] ?? "*";
  const isLeadingSpark = nx > bandCenter + bandHalf * 0.35 && (r * 3 + c * 5) % 6 === 0;
  ctx.fillStyle = isLeadingSpark ? accentColor : color;
  ctx.globalAlpha = isLeadingSpark ? Math.min(0.72, intensity * 0.82) : intensity * 0.46;
  ctx.fillText(glyph, c * cell + cell * 0.5, r * cell + cell * 0.52);
}

function paintOpticalFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  color: string,
  accentColor: string,
  rtl: boolean,
): void {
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

function paintDitherFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  color: string,
  rtl: boolean,
): void {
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

function paintBayerRow(
  ctx: CanvasRenderingContext2D,
  row: number,
  cols: number,
  cell: number,
  front: number,
  rtl: boolean,
): void {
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

function paintSweepKind(
  canvas: HTMLCanvasElement,
  kind: CanvasSweepKind,
  progress: number,
  color: string,
  accentColor: string,
  rtl: boolean,
): void {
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
      rtl,
    );
  } else {
    paintDitherFrame(surface.ctx, surface.width, surface.height, progress, color, rtl);
  }
}

export function runCanvasSweep(
  canvas: HTMLCanvasElement,
  kind: CanvasSweepKind,
  onDone: () => void,
  options: CanvasSweepOptions = {},
): () => void {
  const hostEl = options.hostEl ?? null;
  if (prefersReducedMotion() || typeof requestAnimationFrame === "undefined") {
    clearCanvas(canvas);
    hostEl?.style.removeProperty("--yg-shutter-progress");
    onDone();
    return () => undefined;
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

  const tick = (now: number) => {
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
      Math.min(1, progress * 1.08 + 0.06).toFixed(3),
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

export interface ViewportShutterOptions {
  readonly direction?: "ltr" | "rtl";
  readonly durationMs?: number;
}

const WIPE_SVG_WIDTH = 6400;
const WIPE_TILE_HEIGHT = 16;
const WIPE_CELL = 4;
const WIPE_FRONTIER_COLS = 80;
const WIPE_SOLID_EDGE = 3040;
const WIPE_EMPTY_EDGE = WIPE_SOLID_EDGE + WIPE_FRONTIER_COLS * WIPE_CELL;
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
    const radius = (0.85 + density * 1.35).toFixed(2);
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

function runFallbackViewportShutter(commit: () => void, durationMs: number): void {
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
  const tick = (now: number) => {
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

interface ViewTransitionLike {
  readonly finished: Promise<void>;
}

function getStartViewTransition(): ((update: () => void) => ViewTransitionLike) | null {
  if (typeof document === "undefined" || !("startViewTransition" in document)) return null;
  const candidate = Reflect.get(document, "startViewTransition");
  if (typeof candidate !== "function") return null;
  return (update: () => void) => candidate.call(document, update);
}

export function runViewportShutter(commit: () => void, options: ViewportShutterOptions = {}): void {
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
  const fromPos =
    direction === "rtl" ? `${vw - WIPE_SOLID_EDGE}px 0px` : `${-WIPE_EMPTY_EDGE}px 0px`;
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
    transition.finished.catch(() => undefined).finally(clearWipeVars);
  } catch {
    clearWipeVars();
    commit();
  }
}

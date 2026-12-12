export const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const OPTICAL_GLYPHS = [".", "+", "\u2212", "=", "\u00d7", "*", "1", "0"] as const;
const MAX_DPR = 2;
const MAX_GRID_DIM = 240;
export const OPTICAL_SWEEP_MS = 260;
export const DITHER_SWEEP_MS = 270;

export type CanvasSweepKind = "optical" | "dither";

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

function paintOpticalFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  color: string,
  rtl: boolean,
): void {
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
      const nx = colNorm * 0.88 + (r / Math.max(1, rows)) * 0.12;
      const dist = Math.abs(nx - bandCenter);
      if (dist > bandHalf) continue;
      const intensity = 1 - dist / bandHalf;
      if (intensity <= bayerThreshold(r, c)) continue;
      const rawIdx = Math.floor((intensity * 0.85 + ((r + c) & 3) * 0.08) * OPTICAL_GLYPHS.length);
      const glyph = OPTICAL_GLYPHS[Math.min(OPTICAL_GLYPHS.length - 1, Math.max(0, rawIdx))] ?? "*";
      ctx.globalAlpha = intensity * 0.78;
      ctx.fillText(glyph, c * cell + cell * 0.5, r * cell + cell * 0.52);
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

export function runCanvasSweep(
  canvas: HTMLCanvasElement,
  kind: CanvasSweepKind,
  onDone: () => void,
): () => void {
  if (prefersReducedMotion() || typeof requestAnimationFrame === "undefined") {
    clearCanvas(canvas);
    onDone();
    return () => {};
  }

  const duration = kind === "optical" ? OPTICAL_SWEEP_MS : DITHER_SWEEP_MS;
  const token = kind === "optical" ? "--yg-text" : "--yg-brand";
  const color = resolveCanvasTokenColor(canvas, token);
  const rtl = isNodeRtl(canvas);
  const startedAt = typeof performance !== "undefined" ? performance.now() : 0;
  let rafId = 0;
  let cancelled = false;

  const tick = (now: number) => {
    if (cancelled) return;
    const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
    const surface = prepareCanvas(canvas);
    if (surface) {
      if (kind === "optical") {
        paintOpticalFrame(surface.ctx, surface.width, surface.height, progress, color, rtl);
      } else {
        paintDitherFrame(surface.ctx, surface.width, surface.height, progress, color, rtl);
      }
    }
    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      clearCanvas(canvas);
      onDone();
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    clearCanvas(canvas);
  };
}

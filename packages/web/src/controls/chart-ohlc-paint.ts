export interface ChartCandle {
  id: string;
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface ChartPriceMarker {
  id: string;
  label: string;
  price: number;
  tone?: "brand" | "up" | "down" | "neutral";
}

export interface OhlcPaintConfig {
  candles: readonly ChartCandle[];
  markers: readonly ChartPriceMarker[];
  highlightedMarkerId: string | null | undefined;
  activeIndex: number | null;
  showEma: boolean;
  formatPrice: (price: number) => string;
}

export const OHLC_PAD_L = 10;
export const OHLC_PAD_R = 78;
const OHLC_PAD_T = 14;
const OHLC_PAD_B = 26;

interface OhlcPalette {
  up: string;
  down: string;
  brand: string;
  onBrand: string;
  emaFast: string;
  emaSlow: string;
  grid: string;
  ink: string;
  muted: string;
  surface: string;
}

interface OhlcMetrics {
  width: number;
  plotW: number;
  plotH: number;
  volH: number;
  maxP: number;
  span: number;
  maxVol: number;
  step: number;
  bodyW: number;
  yOf: (price: number) => number;
}

interface OhlcDrawContext {
  ctx: CanvasRenderingContext2D;
  m: OhlcMetrics;
  pal: OhlcPalette;
  cfg: OhlcPaintConfig;
}

function computeEma(values: readonly number[], period: number): number[] {
  const k = 2 / (period + 1);
  let prev = values[0] ?? 0;
  return values.map((v, i) => {
    prev = i === 0 ? v : v * k + prev * (1 - k);
    return prev;
  });
}

function readColor(paletteEl: HTMLElement, token: string): string {
  const swatch = paletteEl.querySelector(`[data-token="${token}"]`);
  if (!swatch || typeof window === "undefined") return "currentColor";
  return window.getComputedStyle(swatch).color || "currentColor";
}

function readOhlcPalette(el: HTMLElement): OhlcPalette {
  const c = (t: string) => readColor(el, t);
  return {
    up: c("up"),
    down: c("down"),
    brand: c("brand"),
    onBrand: c("on-brand"),
    emaFast: c("ema-fast"),
    emaSlow: c("ema-slow"),
    grid: c("grid"),
    ink: c("ink"),
    muted: c("muted"),
    surface: c("surface"),
  };
}

function computeOhlcMetrics(width: number, height: number, cfg: OhlcPaintConfig): OhlcMetrics {
  const plotW = Math.max(1, width - OHLC_PAD_L - OHLC_PAD_R);
  const plotH = Math.max(1, height - OHLC_PAD_T - OHLC_PAD_B);
  const volH = plotH * 0.16;
  const priceH = plotH - volH - 10;

  let minP = Number.POSITIVE_INFINITY;
  let maxP = Number.NEGATIVE_INFINITY;
  let maxVol = 0;
  for (const c of cfg.candles) {
    minP = Math.min(minP, c.low);
    maxP = Math.max(maxP, c.high);
    maxVol = Math.max(maxVol, c.volume ?? 0);
  }
  for (const m of cfg.markers) {
    minP = Math.min(minP, m.price);
    maxP = Math.max(maxP, m.price);
  }
  const baseSpan = maxP - minP;
  const padSpan = (baseSpan > 0 ? baseSpan : Math.max(Math.abs(maxP) * 0.05, 1e-6)) * 0.08;
  minP -= padSpan;
  maxP += padSpan;
  const span = maxP - minP || 1;
  const step = plotW / cfg.candles.length;
  const bodyW = Math.max(2, Math.min(9, Math.floor(step * 0.62)));
  const yOf = (price: number) => OHLC_PAD_T + ((maxP - price) / span) * priceH;
  return { width, plotW, plotH, volH, maxP, span, maxVol, step, bodyW, yOf };
}

function drawDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  dash: number[],
  width = 1,
  alpha = 1,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.globalAlpha = alpha;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  bg: string,
  fg: string,
  text: string,
  align: "left" | "center" = "center",
) {
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 18, 3);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, align === "left" ? x + 5 : x + w / 2, y + 9.5);
}

function drawOhlcGrid({ ctx, m, pal, cfg }: OhlcDrawContext, blockedPillYs: readonly number[]) {
  for (let i = 0; i <= 5; i += 1) {
    const price = m.maxP - (m.span * i) / 5;
    const y = Math.round(m.yOf(price)) + 0.5;
    drawDashedLine(ctx, OHLC_PAD_L, y, OHLC_PAD_L + m.plotW, y, pal.grid, [2, 3]);
    if (blockedPillYs.some((py) => Math.abs(y - py) < 18)) continue;
    ctx.fillStyle = pal.muted;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(cfg.formatPrice(price), m.width - 8, y);
  }
}

function drawOhlcVolume({ ctx, m, pal, cfg }: OhlcDrawContext) {
  if (m.maxVol <= 0) return;
  const volBase = OHLC_PAD_T + m.plotH;
  for (let i = 0; i < cfg.candles.length; i += 1) {
    const c = cfg.candles[i];
    if (!c?.volume) continue;
    const x = OHLC_PAD_L + i * m.step + m.step / 2;
    const h = Math.max(2, (c.volume / m.maxVol) * m.volH);
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = c.close >= c.open ? pal.up : pal.down;
    ctx.fillRect(Math.round(x - m.bodyW / 2), Math.round(volBase - h), m.bodyW, Math.round(h));
    ctx.restore();
  }
}

function drawOhlcCurve(
  { ctx, m }: OhlcDrawContext,
  vals: readonly number[],
  color: string,
  width: number,
  alpha: number,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  vals.forEach((v, i) => {
    const x = OHLC_PAD_L + i * m.step + m.step / 2;
    const y = m.yOf(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
}

function drawOhlcCandles({ ctx, m, pal, cfg }: OhlcDrawContext) {
  cfg.candles.forEach((c, i) => {
    const color = c.close >= c.open ? pal.up : pal.down;
    const cxPos = Math.round(OHLC_PAD_L + i * m.step + m.step / 2) + 0.5;
    const yOpen = m.yOf(c.open);
    const yClose = m.yOf(c.close);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cxPos, Math.round(m.yOf(c.high)) + 0.5);
    ctx.lineTo(cxPos, Math.round(m.yOf(c.low)) + 0.5);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(cxPos - m.bodyW / 2),
      Math.round(Math.min(yOpen, yClose)),
      m.bodyW,
      Math.max(2, Math.round(Math.abs(yClose - yOpen))),
    );
  });
}

function markerColor(tone: ChartPriceMarker["tone"], pal: OhlcPalette): string {
  if (tone === "up") return pal.up;
  if (tone === "down") return pal.down;
  return tone === "neutral" ? pal.muted : pal.brand;
}

function drawOhlcMarkers({ ctx, m, pal, cfg }: OhlcDrawContext) {
  for (const marker of cfg.markers) {
    const y = Math.round(m.yOf(marker.price)) + 0.5;
    const isHit = Boolean(cfg.highlightedMarkerId && marker.id === cfg.highlightedMarkerId);
    const isBrand = isHit || !marker.tone || marker.tone === "brand";
    drawDashedLine(
      ctx,
      OHLC_PAD_L,
      y,
      OHLC_PAD_L + m.plotW,
      y,
      isHit ? pal.brand : markerColor(marker.tone, pal),
      isHit ? [] : [4, 3],
      isHit ? 1.5 : 1,
    );
    const tag = `${marker.label} ${cfg.formatPrice(marker.price)}`;
    drawPill(
      ctx,
      OHLC_PAD_L + 6,
      y - 9,
      ctx.measureText(tag).width + 10,
      isBrand ? pal.brand : pal.surface,
      isBrand ? pal.onBrand : pal.ink,
      tag,
      "left",
    );
  }
}

function drawOhlcCrosshair(
  { ctx, m, pal, cfg }: OhlcDrawContext,
  candle: ChartCandle,
  idx: number,
) {
  const cxPos = Math.round(OHLC_PAD_L + idx * m.step + m.step / 2) + 0.5;
  const yClose = Math.round(m.yOf(candle.close)) + 0.5;
  drawDashedLine(ctx, cxPos, OHLC_PAD_T, cxPos, OHLC_PAD_T + m.plotH, pal.muted, [3, 3], 1, 0.65);
  drawDashedLine(ctx, OHLC_PAD_L, yClose, OHLC_PAD_L + m.plotW, yClose, pal.muted, [3, 3], 1, 0.65);
  ctx.fillStyle = pal.brand;
  ctx.beginPath();
  ctx.arc(cxPos, yClose, 3.5, 0, Math.PI * 2);
  ctx.fill();

  drawPill(
    ctx,
    OHLC_PAD_L + m.plotW + 4,
    Math.round(yClose) - 9,
    OHLC_PAD_R - 8,
    pal.ink,
    pal.surface,
    cfg.formatPrice(candle.close),
  );
  const timeW = ctx.measureText(candle.label).width + 12;
  const timeX = Math.max(OHLC_PAD_L, Math.min(OHLC_PAD_L + m.plotW - timeW, cxPos - timeW / 2));
  drawPill(
    ctx,
    Math.round(timeX),
    OHLC_PAD_T + m.plotH + 4,
    Math.round(timeW),
    pal.ink,
    pal.surface,
    candle.label,
  );
}

function drawOhlcLastPrice(
  { ctx, m, pal, cfg }: OhlcDrawContext,
  last: ChartCandle,
  showPill: boolean,
) {
  const y = Math.round(m.yOf(last.close));
  const color = last.close >= last.open ? pal.up : pal.down;
  drawDashedLine(ctx, OHLC_PAD_L, y + 0.5, OHLC_PAD_L + m.plotW, y + 0.5, color, [2, 2], 1, 0.45);
  if (showPill) {
    drawPill(
      ctx,
      OHLC_PAD_L + m.plotW + 4,
      y - 9,
      OHLC_PAD_R - 8,
      color,
      pal.surface,
      cfg.formatPrice(last.close),
    );
  }
}

function tickPlacement(i: number, n: number, x: number, w: number) {
  if (i === 0) return { align: "left" as const, left: x, right: x + w };
  if (i === n - 1) return { align: "right" as const, left: x - w, right: x };
  return { align: "center" as const, left: x - w / 2, right: x + w / 2 };
}

function buildTimeTickIndices(
  n: number,
  plotW: number,
  maxLabelW: number,
  minGap: number,
): number[] {
  const maxTicks = Math.max(2, Math.min(6, Math.floor((plotW + minGap) / (maxLabelW + minGap))));
  const step = Math.max(1, Math.ceil((n - 1) / Math.max(1, maxTicks - 1)));
  const out: number[] = [];
  for (let i = 0; i < n - 1; i += step) out.push(i);
  out.push(n - 1);
  return out;
}

function drawOhlcTimeTicks(
  { ctx, m, pal, cfg }: OhlcDrawContext,
  activeSpan: readonly [number, number] | null,
) {
  const n = cfg.candles.length;
  if (n === 0) return;
  const minGap = 12;
  const maxLabelW = Math.max(24, ...cfg.candles.map((c) => ctx.measureText(c.label).width));
  const indices = buildTimeTickIndices(n, m.plotW, maxLabelW, minGap);
  const lastCandle = cfg.candles[n - 1];
  const lastLeft = lastCandle
    ? OHLC_PAD_L + (n - 1) * m.step + m.step / 2 - ctx.measureText(lastCandle.label).width
    : Number.POSITIVE_INFINITY;

  ctx.fillStyle = pal.muted;
  ctx.textBaseline = "top";
  let prevRight = Number.NEGATIVE_INFINITY;
  for (const i of indices) {
    const c = cfg.candles[i];
    if (!c) continue;
    const x = OHLC_PAD_L + i * m.step + m.step / 2;
    const { align, left, right } = tickPlacement(i, n, x, ctx.measureText(c.label).width);
    const hitsInteriorEnd = i > 0 && i < n - 1 && right + minGap > lastLeft;
    const hitsActive = activeSpan !== null && left < activeSpan[1] && right > activeSpan[0];
    if (left < prevRight + minGap || hitsInteriorEnd || hitsActive) continue;
    ctx.textAlign = align;
    ctx.fillText(c.label, x, OHLC_PAD_T + m.plotH + 8);
    prevRight = right;
  }
}

function resolveOhlcFocus(ctx: CanvasRenderingContext2D, m: OhlcMetrics, cfg: OhlcPaintConfig) {
  const last = cfg.candles.at(-1);
  const activeCandle = cfg.activeIndex !== null ? cfg.candles[cfg.activeIndex] : undefined;
  const lastY = last ? Math.round(m.yOf(last.close)) : null;
  const activeY = activeCandle ? Math.round(m.yOf(activeCandle.close)) : null;
  const showLastPill = lastY !== null && (activeY === null || Math.abs(activeY - lastY) >= 20);
  const blockedPillYs: number[] = [];
  if (activeY !== null) blockedPillYs.push(activeY);
  if (showLastPill && lastY !== null) blockedPillYs.push(lastY);
  let activeSpan: readonly [number, number] | null = null;
  if (activeCandle && cfg.activeIndex !== null) {
    const cxPos = OHLC_PAD_L + cfg.activeIndex * m.step + m.step / 2;
    const timeW = ctx.measureText(activeCandle.label).width + 12;
    const timeX = Math.max(OHLC_PAD_L, Math.min(OHLC_PAD_L + m.plotW - timeW, cxPos - timeW / 2));
    activeSpan = [timeX - 4, timeX + timeW + 4];
  }
  return { last, activeCandle, showLastPill, blockedPillYs, activeSpan };
}

export function paintOhlcCanvas(
  wrap: HTMLDivElement,
  canvas: HTMLCanvasElement,
  palette: HTMLDivElement,
  cfg: OhlcPaintConfig,
) {
  const rect = wrap.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const pw = Math.max(1, Math.round(rect.width * dpr));
  const ph = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  ctx.font = '500 11px "JetBrains Mono", ui-monospace, Menlo, monospace';

  const drawCtx: OhlcDrawContext = {
    ctx,
    m: computeOhlcMetrics(rect.width, rect.height, cfg),
    pal: readOhlcPalette(palette),
    cfg,
  };
  const { last, activeCandle, showLastPill, blockedPillYs, activeSpan } = resolveOhlcFocus(
    ctx,
    drawCtx.m,
    cfg,
  );
  drawOhlcGrid(drawCtx, blockedPillYs);
  drawOhlcVolume(drawCtx);
  if (cfg.showEma && cfg.candles.length >= 6) {
    const closes = cfg.candles.map((c) => c.close);
    drawOhlcCurve(drawCtx, computeEma(closes, 26), drawCtx.pal.emaSlow, 1.25, 0.55);
    drawOhlcCurve(drawCtx, computeEma(closes, 12), drawCtx.pal.emaFast, 1.5, 0.85);
  }
  drawOhlcCandles(drawCtx);
  drawOhlcMarkers(drawCtx);
  if (last) drawOhlcLastPrice(drawCtx, last, showLastPill);
  drawOhlcTimeTicks(drawCtx, activeSpan);
  if (activeCandle && cfg.activeIndex !== null) {
    drawOhlcCrosshair(drawCtx, activeCandle, cfg.activeIndex);
  }
}

import { formatNumber } from "../foundation/format.js";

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

function computeEma(values: readonly number[], period: number): number[] {
  const k = 2 / (period + 1);
  const out: number[] = [];
  let prev = values[0] ?? 0;
  for (let i = 0; i < values.length; i += 1) {
    const v = values[i] ?? prev;
    prev = i === 0 ? v : v * k + prev * (1 - k);
    out.push(prev);
  }
  return out;
}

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
  height: number;
  padL: number;
  padR: number;
  padT: number;
  plotW: number;
  plotH: number;
  volH: number;
  priceH: number;
  minP: number;
  maxP: number;
  span: number;
  maxVol: number;
  step: number;
  bodyW: number;
  yOf: (price: number) => number;
}

function readPaletteColor(paletteEl: HTMLElement, token: string): string {
  const swatch = paletteEl.querySelector(`[data-token="${token}"]`);
  if (!swatch || typeof window === "undefined") return "currentColor";
  return window.getComputedStyle(swatch).color || "currentColor";
}

function readOhlcPalette(paletteEl: HTMLElement): OhlcPalette {
  return {
    up: readPaletteColor(paletteEl, "up"),
    down: readPaletteColor(paletteEl, "down"),
    brand: readPaletteColor(paletteEl, "brand"),
    onBrand: readPaletteColor(paletteEl, "on-brand"),
    emaFast: readPaletteColor(paletteEl, "ema-fast"),
    emaSlow: readPaletteColor(paletteEl, "ema-slow"),
    grid: readPaletteColor(paletteEl, "grid"),
    ink: readPaletteColor(paletteEl, "ink"),
    muted: readPaletteColor(paletteEl, "muted"),
    surface: readPaletteColor(paletteEl, "surface"),
  };
}

export function formatOhlcPrice(price: number, locale: string | undefined): string {
  return formatNumber(price, { locale, maximumFractionDigits: price >= 1000 ? 0 : 2 });
}

function computeOhlcMetrics(
  width: number,
  height: number,
  candles: readonly ChartCandle[],
  markers: readonly ChartPriceMarker[],
): OhlcMetrics {
  const padL = 10;
  const padR = 70;
  const padT = 14;
  const padB = 26;
  const plotW = Math.max(1, width - padL - padR);
  const plotH = Math.max(1, height - padT - padB);
  const volH = plotH * 0.16;
  const priceH = plotH - volH - 10;

  let minP = Number.POSITIVE_INFINITY;
  let maxP = Number.NEGATIVE_INFINITY;
  let maxVol = 0;
  for (const c of candles) {
    minP = Math.min(minP, c.low);
    maxP = Math.max(maxP, c.high);
    maxVol = Math.max(maxVol, c.volume ?? 0);
  }
  for (const m of markers) {
    minP = Math.min(minP, m.price);
    maxP = Math.max(maxP, m.price);
  }
  const padSpan = (maxP - minP || 1) * 0.08;
  minP -= padSpan;
  maxP += padSpan;
  const span = maxP - minP || 1;
  const step = plotW / candles.length;
  const bodyW = Math.max(2, Math.min(9, Math.floor(step * 0.62)));
  const yOf = (price: number) => padT + ((maxP - price) / span) * priceH;

  return {
    width,
    height,
    padL,
    padR,
    padT,
    plotW,
    plotH,
    volH,
    priceH,
    minP,
    maxP,
    span,
    maxVol,
    step,
    bodyW,
    yOf,
  };
}

function drawOhlcGrid(
  ctx: CanvasRenderingContext2D,
  m: OhlcMetrics,
  pal: OhlcPalette,
  locale: string | undefined,
  lastPriceY: number | null,
) {
  const gridSteps = 5;
  for (let i = 0; i <= gridSteps; i += 1) {
    const price = m.maxP - (m.span * i) / gridSteps;
    const y = Math.round(m.yOf(price)) + 0.5;
    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(m.padL, y);
    ctx.lineTo(m.padL + m.plotW, y);
    ctx.stroke();
    ctx.restore();

    if (lastPriceY !== null && Math.abs(y - lastPriceY) < 18) continue;
    ctx.fillStyle = pal.muted;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(formatOhlcPrice(price, locale), m.width - 8, y);
  }
}

function drawOhlcVolume(
  ctx: CanvasRenderingContext2D,
  m: OhlcMetrics,
  pal: OhlcPalette,
  candles: readonly ChartCandle[],
) {
  if (m.maxVol <= 0) return;
  const volBase = m.padT + m.plotH;
  for (let i = 0; i < candles.length; i += 1) {
    const c = candles[i];
    if (!c?.volume) continue;
    const x = m.padL + i * m.step + m.step / 2;
    const h = Math.max(2, (c.volume / m.maxVol) * m.volH);
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = c.close >= c.open ? pal.up : pal.down;
    ctx.fillRect(Math.round(x - m.bodyW / 2), Math.round(volBase - h), m.bodyW, Math.round(h));
    ctx.restore();
  }
}

function drawOhlcCurve(
  ctx: CanvasRenderingContext2D,
  m: OhlcMetrics,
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
    const x = m.padL + i * m.step + m.step / 2;
    const y = m.yOf(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
}

function drawOhlcCandles(
  ctx: CanvasRenderingContext2D,
  m: OhlcMetrics,
  pal: OhlcPalette,
  candles: readonly ChartCandle[],
) {
  candles.forEach((c, i) => {
    const color = c.close >= c.open ? pal.up : pal.down;
    const cxPos = Math.round(m.padL + i * m.step + m.step / 2) + 0.5;
    const yHigh = Math.round(m.yOf(c.high)) + 0.5;
    const yLow = Math.round(m.yOf(c.low)) + 0.5;
    const yOpen = m.yOf(c.open);
    const yClose = m.yOf(c.close);
    const top = Math.round(Math.min(yOpen, yClose));
    const h = Math.max(2, Math.round(Math.abs(yClose - yOpen)));

    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cxPos, yHigh);
    ctx.lineTo(cxPos, yLow);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.fillRect(Math.round(cxPos - m.bodyW / 2), top, m.bodyW, h);
  });
}

function markerStrokeColor(tone: ChartPriceMarker["tone"], pal: OhlcPalette): string {
  if (tone === "up") return pal.up;
  if (tone === "down") return pal.down;
  if (tone === "neutral") return pal.muted;
  return pal.brand;
}

function drawOhlcMarkers(
  ctx: CanvasRenderingContext2D,
  m: OhlcMetrics,
  pal: OhlcPalette,
  markers: readonly ChartPriceMarker[],
  highlightedMarkerId: string | null | undefined,
  locale: string | undefined,
) {
  for (const marker of markers) {
    const y = Math.round(m.yOf(marker.price)) + 0.5;
    const isHighlighted = Boolean(highlightedMarkerId && marker.id === highlightedMarkerId);
    const isBrand = isHighlighted || !marker.tone || marker.tone === "brand";
    ctx.save();
    ctx.strokeStyle = isHighlighted ? pal.brand : markerStrokeColor(marker.tone, pal);
    ctx.lineWidth = isHighlighted ? 1.5 : 1;
    ctx.setLineDash(isHighlighted ? [] : [4, 3]);
    ctx.beginPath();
    ctx.moveTo(m.padL, y);
    ctx.lineTo(m.padL + m.plotW, y);
    ctx.stroke();
    ctx.restore();

    const tag = `${marker.label} ${formatOhlcPrice(marker.price, locale)}`;
    const tw = ctx.measureText(tag).width + 10;
    ctx.fillStyle = isBrand ? pal.brand : pal.surface;
    ctx.beginPath();
    ctx.roundRect(m.padL + 6, y - 9, tw, 18, 3);
    ctx.fill();
    ctx.fillStyle = isBrand ? pal.onBrand : pal.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(tag, m.padL + 11, y + 0.5);
  }
}

function drawOhlcCrosshair(
  ctx: CanvasRenderingContext2D,
  m: OhlcMetrics,
  pal: OhlcPalette,
  candle: ChartCandle,
  idx: number,
  locale: string | undefined,
) {
  const cxPos = Math.round(m.padL + idx * m.step + m.step / 2) + 0.5;
  const yClose = Math.round(m.yOf(candle.close)) + 0.5;

  ctx.save();
  ctx.strokeStyle = pal.muted;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(cxPos, m.padT);
  ctx.lineTo(cxPos, m.padT + m.plotH);
  ctx.moveTo(m.padL, yClose);
  ctx.lineTo(m.padL + m.plotW, yClose);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = pal.brand;
  ctx.beginPath();
  ctx.arc(cxPos, yClose, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.roundRect(m.padL + m.plotW + 4, Math.round(yClose) - 9, m.padR - 8, 18, 3);
  ctx.fill();
  ctx.fillStyle = pal.surface;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    formatOhlcPrice(candle.close, locale),
    m.padL + m.plotW + 4 + (m.padR - 8) / 2,
    Math.round(yClose) + 0.5,
  );

  const timeW = ctx.measureText(candle.label).width + 12;
  const timeX = Math.max(m.padL, Math.min(m.padL + m.plotW - timeW, cxPos - timeW / 2));
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.roundRect(Math.round(timeX), m.padT + m.plotH + 4, Math.round(timeW), 18, 3);
  ctx.fill();
  ctx.fillStyle = pal.surface;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(candle.label, Math.round(timeX) + timeW / 2, m.padT + m.plotH + 13);
}

function drawOhlcLastPrice(
  ctx: CanvasRenderingContext2D,
  m: OhlcMetrics,
  pal: OhlcPalette,
  last: ChartCandle,
  locale: string | undefined,
) {
  const y = Math.round(m.yOf(last.close));
  const pillColor = last.close >= last.open ? pal.up : pal.down;
  ctx.save();
  ctx.strokeStyle = pillColor;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);
  ctx.beginPath();
  ctx.moveTo(m.padL, y + 0.5);
  ctx.lineTo(m.padL + m.plotW, y + 0.5);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = pillColor;
  ctx.beginPath();
  ctx.roundRect(m.padL + m.plotW + 4, y - 9, m.padR - 8, 18, 3);
  ctx.fill();
  ctx.fillStyle = pal.surface;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    formatOhlcPrice(last.close, locale),
    m.padL + m.plotW + 4 + (m.padR - 8) / 2,
    y + 0.5,
  );
}

function drawOhlcTimeTicks(
  ctx: CanvasRenderingContext2D,
  m: OhlcMetrics,
  pal: OhlcPalette,
  candles: readonly ChartCandle[],
  activeX: number | null,
) {
  const tickCount = Math.min(6, candles.length);
  const tickStep = Math.max(1, Math.floor((candles.length - 1) / Math.max(1, tickCount - 1)));
  ctx.fillStyle = pal.muted;
  ctx.textBaseline = "top";
  for (let i = 0; i < candles.length; i += tickStep) {
    const c = candles[i];
    if (!c) continue;
    const x = m.padL + i * m.step + m.step / 2;
    if (activeX !== null && Math.abs(x - activeX) < 36) continue;
    ctx.textAlign = i === 0 ? "left" : i + tickStep >= candles.length ? "right" : "center";
    ctx.fillText(c.label, x, m.padT + m.plotH + 8);
  }
}

export interface OhlcPaintConfig {
  candles: readonly ChartCandle[];
  markers: readonly ChartPriceMarker[];
  highlightedMarkerId: string | null | undefined;
  activeIndex: number | null;
  showEma: boolean;
  locale: string | undefined;
}

function resolveOhlcFocus(metrics: OhlcMetrics, cfg: OhlcPaintConfig) {
  const last = cfg.candles.at(-1);
  const activeCandle = cfg.activeIndex !== null ? cfg.candles[cfg.activeIndex] : undefined;
  const focusCandle = activeCandle ?? last;
  const focusY = focusCandle ? Math.round(metrics.yOf(focusCandle.close)) : null;
  const activeX =
    activeCandle && cfg.activeIndex !== null
      ? metrics.padL + cfg.activeIndex * metrics.step + metrics.step / 2
      : null;
  return { last, activeCandle, focusY, activeX };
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

  const pal = readOhlcPalette(palette);
  const metrics = computeOhlcMetrics(rect.width, rect.height, cfg.candles, cfg.markers);
  const { last, activeCandle, focusY, activeX } = resolveOhlcFocus(metrics, cfg);
  drawOhlcGrid(ctx, metrics, pal, cfg.locale, focusY);
  drawOhlcVolume(ctx, metrics, pal, cfg.candles);
  if (cfg.showEma && cfg.candles.length >= 6) {
    const closes = cfg.candles.map((c) => c.close);
    drawOhlcCurve(ctx, metrics, computeEma(closes, 26), pal.emaSlow, 1.25, 0.55);
    drawOhlcCurve(ctx, metrics, computeEma(closes, 12), pal.emaFast, 1.5, 0.85);
  }
  drawOhlcCandles(ctx, metrics, pal, cfg.candles);
  drawOhlcMarkers(ctx, metrics, pal, cfg.markers, cfg.highlightedMarkerId, cfg.locale);
  if (last) drawOhlcLastPrice(ctx, metrics, pal, last, cfg.locale);
  drawOhlcTimeTicks(ctx, metrics, pal, cfg.candles, activeX);
  if (activeCandle && cfg.activeIndex !== null) {
    drawOhlcCrosshair(ctx, metrics, pal, activeCandle, cfg.activeIndex, cfg.locale);
  }
}

"use client";
import { useEffect, useRef, useState } from "react";
import { formatNumber } from "../foundation/format.js";
import { cx, Heading, Stack } from "../foundation/foundation.js";
import {
  type ChartCandle,
  type ChartPriceMarker,
  OHLC_PAD_L,
  OHLC_PAD_R,
  paintOhlcCanvas,
} from "./chart-ohlc-paint.js";
import { type DataColumn, type DataRow, DataTable } from "./table.js";

function countFractionDigits(value: number): number {
  if (!Number.isFinite(value) || value === 0) return 0;
  const normalized = Number(Math.abs(value).toPrecision(10)).toString();
  if (normalized.includes("e-")) {
    const [mantissa = "", expStr = "0"] = normalized.split("e-");
    const fracLen = mantissa.includes(".") ? (mantissa.split(".")[1]?.length ?? 0) : 0;
    return Math.min(8, Number.parseInt(expStr, 10) + fracLen);
  }
  const dot = normalized.indexOf(".");
  return dot < 0 ? 0 : Math.min(8, normalized.length - dot - 1);
}

function summarizeOhlcPrices(
  candles: readonly ChartCandle[],
  markers: readonly ChartPriceMarker[],
) {
  let minP = Number.POSITIVE_INFINITY;
  let maxP = Number.NEGATIVE_INFINITY;
  let observed = 0;
  const visit = (v: number) => {
    if (!Number.isFinite(v)) return;
    minP = Math.min(minP, v);
    maxP = Math.max(maxP, v);
    observed = Math.max(observed, countFractionDigits(v));
  };
  for (const c of candles) {
    visit(c.open);
    visit(c.high);
    visit(c.low);
    visit(c.close);
  }
  for (const m of markers) visit(m.price);
  return { minP, maxP, observed };
}

function resolveOhlcFractionDigits(
  candles: readonly ChartCandle[],
  markers: readonly ChartPriceMarker[],
  explicitPrecision?: number,
): number {
  if (
    explicitPrecision !== undefined &&
    Number.isInteger(explicitPrecision) &&
    explicitPrecision >= 0
  ) {
    return Math.min(8, explicitPrecision);
  }
  const { minP, maxP, observed } = summarizeOhlcPrices(candles, markers);
  if (!Number.isFinite(minP) || !Number.isFinite(maxP)) return 2;

  const rawSpan = maxP - minP;
  if (rawSpan <= 0) {
    const absMax = Math.abs(maxP);
    if (absMax === 0) return 0;
    const minNeeded = absMax < 1 ? Math.min(8, Math.ceil(-Math.log10(absMax)) + 1) : 0;
    return Math.min(8, Math.max(minNeeded, Math.min(observed, absMax < 1 ? 8 : 4)));
  }

  const gridStep = rawSpan / 5;
  const stepDigits = gridStep >= 1 ? 0 : Math.min(8, Math.ceil(-Math.log10(gridStep)));
  const maxObserved =
    rawSpan >= 100 ? 2 : rawSpan >= 1 ? 4 : Math.min(8, Math.max(stepDigits + 1, 4));
  return Math.min(8, Math.max(stepDigits, Math.min(observed, maxObserved)));
}

function formatOhlcPrice(price: number, locale: string | undefined, fractionDigits = 2): string {
  const digits = Math.max(0, Math.min(8, Math.trunc(fractionDigits)));
  return formatNumber(price, {
    locale,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function OhlcLegend({ label, seriesIndex }: { label: string; seriesIndex: number }) {
  return (
    <span className="yg-legend" data-series={seriesIndex}>
      <i aria-hidden="true" />
      {label}
    </span>
  );
}

function OhlcHud({
  candle,
  locale,
  fractionDigits,
}: {
  candle: ChartCandle | undefined;
  locale: string | undefined;
  fractionDigits: number;
}) {
  if (!candle) return null;
  const changePct = candle.open !== 0 ? ((candle.close - candle.open) / candle.open) * 100 : 0;
  const dir = changePct >= 0 ? "up" : "down";
  const sign = changePct >= 0 ? "+" : "";
  return (
    <div className="yg-chart-ohlc-hud" aria-live="polite">
      <strong>{candle.label}</strong>
      <span>O {formatOhlcPrice(candle.open, locale, fractionDigits)}</span>
      <span>H {formatOhlcPrice(candle.high, locale, fractionDigits)}</span>
      <span>L {formatOhlcPrice(candle.low, locale, fractionDigits)}</span>
      <span>C {formatOhlcPrice(candle.close, locale, fractionDigits)}</span>
      <span data-direction={dir}>
        {sign}
        {changePct.toFixed(2)}%
      </span>
    </div>
  );
}

function resolvePointerCandleIndex(
  wrap: HTMLDivElement,
  clientX: number,
  count: number,
): number | null {
  const rect = wrap.getBoundingClientRect();
  const plotW = Math.max(1, rect.width - OHLC_PAD_L - OHLC_PAD_R);
  const relX = clientX - rect.left - OHLC_PAD_L;
  if (relX < 0 || relX > plotW || count <= 0) return null;
  return Math.max(0, Math.min(count - 1, Math.floor((relX / plotW) * count)));
}

const SWATCH_TOKENS = [
  "up",
  "down",
  "brand",
  "on-brand",
  "ema-fast",
  "ema-slow",
  "grid",
  "ink",
  "muted",
  "surface",
  "recessed",
] as const;

interface OhlcSharedProps {
  candles: readonly ChartCandle[];
  highlightedMarkerId?: string | null;
  activeCandleIndex?: number | null;
  onActiveCandleChange?: (candle: ChartCandle | null, index: number | null) => void;
  showEma: boolean;
  locale: string | undefined;
}

function OhlcCanvasPlot({
  candles,
  markers,
  highlightedMarkerId,
  activeCandleIndex,
  onActiveCandleChange,
  showEma,
  fractionDigits,
  locale,
}: OhlcSharedProps & {
  markers: readonly ChartPriceMarker[];
  fractionDigits: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const resolvedIndex = hoveredIndex ?? activeCandleIndex ?? null;
  const hudCandle = resolvedIndex !== null ? candles[resolvedIndex] : candles.at(-1);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const palette = paletteRef.current;
    if (!wrap || !canvas || !palette || candles.length === 0) return;
    const formatPrice = (price: number) => formatOhlcPrice(price, locale, fractionDigits);
    const paint = () =>
      paintOhlcCanvas(wrap, canvas, palette, {
        candles,
        markers,
        highlightedMarkerId,
        activeIndex: resolvedIndex,
        showEma,
        formatPrice,
      });
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(wrap);
    const rootEl = wrap.closest(".yg-root") ?? document.documentElement;
    const mo = new MutationObserver(paint);
    mo.observe(rootEl, {
      attributes: true,
      attributeFilter: ["data-appearance", "data-market-convention", "data-contrast", "class"],
    });
    const mediaQueries =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? [
            window.matchMedia("(prefers-color-scheme: dark)"),
            window.matchMedia("(prefers-contrast: more)"),
          ]
        : [];
    for (const mq of mediaQueries) mq.addEventListener("change", paint);
    return () => {
      ro.disconnect();
      mo.disconnect();
      for (const mq of mediaQueries) mq.removeEventListener("change", paint);
    };
  }, [candles, markers, highlightedMarkerId, resolvedIndex, showEma, locale, fractionDigits]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const idx = resolvePointerCandleIndex(wrap, e.clientX, candles.length);
    setHoveredIndex(idx);
    onActiveCandleChange?.(idx !== null ? (candles[idx] ?? null) : null, idx);
  };

  const handlePointerLeave = () => {
    setHoveredIndex(null);
    onActiveCandleChange?.(null, null);
  };

  return (
    <div
      ref={wrapRef}
      className="yg-chart-ohlc-wrap"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <OhlcHud candle={hudCandle} locale={locale} fractionDigits={fractionDigits} />
      <div ref={paletteRef} className="yg-chart-palette" aria-hidden="true">
        {SWATCH_TOKENS.map((token) => (
          <span key={token} className="yg-chart-swatch" data-token={token} />
        ))}
      </div>
      <canvas ref={canvasRef} className="yg-chart-ohlc-canvas" />
    </div>
  );
}

export function OhlcChartFigure({
  id,
  title,
  series,
  unit,
  candles,
  priceMarkers,
  highlightedMarkerId,
  activeCandleIndex,
  onActiveCandleChange,
  showEma,
  pricePrecision,
  source,
  asOf,
  timeLabel,
  locale,
  emptyLabel,
  className,
}: OhlcSharedProps & {
  id: string;
  title: string;
  series: string;
  unit: string;
  priceMarkers: readonly ChartPriceMarker[];
  pricePrecision?: number;
  source: string;
  asOf: string;
  timeLabel: string | undefined;
  emptyLabel: string;
  className: string | undefined;
}) {
  const fractionDigits = resolveOhlcFractionDigits(candles, priceMarkers, pricePrecision);
  const ohlcColumns: DataColumn[] = [
    { id: "time", label: "Time" },
    { id: "open", label: `Open (${unit})`, numeric: true },
    { id: "high", label: `High (${unit})`, numeric: true },
    { id: "low", label: `Low (${unit})`, numeric: true },
    { id: "close", label: `Close (${unit})`, numeric: true },
  ];
  const formatTablePrice = (value: number) =>
    pricePrecision !== undefined
      ? formatOhlcPrice(value, locale, fractionDigits)
      : formatNumber(value, { locale, maximumFractionDigits: 20 });
  const ohlcRows: DataRow[] = candles.map((c) => ({
    id: c.id,
    cells: {
      time: c.label,
      open: formatTablePrice(c.open),
      high: formatTablePrice(c.high),
      low: formatTablePrice(c.low),
      close: formatTablePrice(c.close),
    },
  }));
  return (
    <figure className={cx("yg-chart yg-chart-ohlc", className)} aria-labelledby={id}>
      <figcaption id={id}>
        <Heading level={3}>{title}</Heading>
        <div className="yg-chart-legends">
          <OhlcLegend label={`${series} (${unit})`} seriesIndex={1} />
          {showEma && <OhlcLegend label="EMA 12" seriesIndex={2} />}
        </div>
      </figcaption>
      <OhlcCanvasPlot
        candles={candles}
        markers={priceMarkers}
        highlightedMarkerId={highlightedMarkerId}
        activeCandleIndex={activeCandleIndex}
        onActiveCandleChange={onActiveCandleChange}
        showEma={showEma}
        fractionDigits={fractionDigits}
        locale={locale}
      />
      <p className="yg-meta">
        {source} · <time dateTime={asOf}>{timeLabel ?? asOf}</time>
      </p>
      <details>
        <summary>View readings</summary>
        <Stack>
          <DataTable
            caption={title}
            locale={locale}
            emptyLabel={emptyLabel}
            columns={ohlcColumns}
            rows={ohlcRows}
          />
        </Stack>
      </details>
    </figure>
  );
}

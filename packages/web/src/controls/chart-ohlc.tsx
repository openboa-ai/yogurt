"use client";
import { useEffect, useRef, useState } from "react";
import { formatNumber } from "../foundation/format.js";
import { cx, Heading, Stack } from "../foundation/foundation.js";
import {
  type ChartCandle,
  type ChartPriceMarker,
  formatOhlcPrice,
  paintOhlcCanvas,
} from "./chart-ohlc-paint.js";
import { type DataColumn, type DataRow, DataTable } from "./table.js";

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
}: {
  candle: ChartCandle | undefined;
  locale: string | undefined;
}) {
  if (!candle) return null;
  const changePct = candle.open !== 0 ? ((candle.close - candle.open) / candle.open) * 100 : 0;
  const dir = changePct >= 0 ? "up" : "down";
  const sign = changePct >= 0 ? "+" : "";
  return (
    <div className="yg-chart-ohlc-hud" aria-live="polite">
      <strong>{candle.label}</strong>
      <span>O {formatOhlcPrice(candle.open, locale)}</span>
      <span>H {formatOhlcPrice(candle.high, locale)}</span>
      <span>L {formatOhlcPrice(candle.low, locale)}</span>
      <span>C {formatOhlcPrice(candle.close, locale)}</span>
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
  const padL = 10;
  const padR = 70;
  const plotW = Math.max(1, rect.width - padL - padR);
  const relX = clientX - rect.left - padL;
  if (relX < 0 || relX > plotW || count <= 0) return null;
  return Math.max(0, Math.min(count - 1, Math.floor((relX / plotW) * count)));
}

function OhlcCanvasPlot({
  candles,
  markers,
  highlightedMarkerId,
  activeCandleIndex,
  onActiveCandleChange,
  showEma,
  locale,
}: {
  candles: readonly ChartCandle[];
  markers: readonly ChartPriceMarker[];
  highlightedMarkerId?: string | null;
  activeCandleIndex?: number | null;
  onActiveCandleChange?: (candle: ChartCandle | null, index: number | null) => void;
  showEma: boolean;
  locale: string | undefined;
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
    const paint = () =>
      paintOhlcCanvas(wrap, canvas, palette, {
        candles,
        markers,
        highlightedMarkerId,
        activeIndex: resolvedIndex,
        showEma,
        locale,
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
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [candles, markers, highlightedMarkerId, resolvedIndex, showEma, locale]);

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
      <OhlcHud candle={hudCandle} locale={locale} />
      <div ref={paletteRef} className="yg-chart-palette" aria-hidden="true">
        <span className="yg-chart-swatch" data-token="up" />
        <span className="yg-chart-swatch" data-token="down" />
        <span className="yg-chart-swatch" data-token="brand" />
        <span className="yg-chart-swatch" data-token="on-brand" />
        <span className="yg-chart-swatch" data-token="ema-fast" />
        <span className="yg-chart-swatch" data-token="ema-slow" />
        <span className="yg-chart-swatch" data-token="grid" />
        <span className="yg-chart-swatch" data-token="ink" />
        <span className="yg-chart-swatch" data-token="muted" />
        <span className="yg-chart-swatch" data-token="surface" />
        <span className="yg-chart-swatch" data-token="recessed" />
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
  source,
  asOf,
  timeLabel,
  locale,
  emptyLabel,
  className,
}: {
  id: string;
  title: string;
  series: string;
  unit: string;
  candles: readonly ChartCandle[];
  priceMarkers: readonly ChartPriceMarker[];
  highlightedMarkerId?: string | null;
  activeCandleIndex?: number | null;
  onActiveCandleChange?: (candle: ChartCandle | null, index: number | null) => void;
  showEma: boolean;
  source: string;
  asOf: string;
  timeLabel: string | undefined;
  locale: string | undefined;
  emptyLabel: string;
  className: string | undefined;
}) {
  const ohlcColumns: DataColumn[] = [
    { id: "time", label: "Time" },
    { id: "open", label: `Open (${unit})`, numeric: true },
    { id: "high", label: `High (${unit})`, numeric: true },
    { id: "low", label: `Low (${unit})`, numeric: true },
    { id: "close", label: `Close (${unit})`, numeric: true },
  ];
  const ohlcRows: DataRow[] = candles.slice(-12).map((c) => ({
    id: c.id,
    cells: {
      time: c.label,
      open: formatNumber(c.open, { locale }),
      high: formatNumber(c.high, { locale }),
      low: formatNumber(c.low, { locale }),
      close: formatNumber(c.close, { locale }),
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

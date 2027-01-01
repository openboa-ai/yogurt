"use client";
import { useId } from "react";
import { formatNumber } from "../foundation/format.js";
import { cssVars, cx, Heading, Stack } from "../foundation/foundation.js";
import { OhlcChartFigure } from "./chart-ohlc.js";
import type { ChartCandle, ChartPriceMarker } from "./chart-ohlc-paint.js";
import { type DataColumn, type DataRow, DataTable, type Observation } from "./table.js";

export type { ChartCandle, ChartPriceMarker };

export function Legend({ label, seriesIndex = 1 }: { label: string; seriesIndex?: number }) {
  const safeIndex = Number.isFinite(seriesIndex) ? Math.max(1, Math.trunc(seriesIndex)) : 1;
  return (
    <span className="yg-legend" data-series={((safeIndex - 1) % 8) + 1}>
      <i aria-hidden="true" />
      {label}
    </span>
  );
}

export interface Reading {
  id: string;
  label: string;
  value: number | null;
}

export interface ChartSeries {
  id: string;
  label: string;
  points: Reading[];
}

type BuiltChartSeries = ChartSeries & {
  path: string;
  areaPath: string;
  dots: { id: string; x: number; y: number }[];
  colorSlot: number;
};

function isFiniteReading(value: number | null): value is number {
  return value !== null && Number.isFinite(value);
}

function buildFirstSeenPointMap(points: readonly Reading[]): Map<string, Reading> {
  const byId = new Map<string, Reading>();
  for (const point of points) {
    if (!byId.has(point.id)) byId.set(point.id, point);
  }
  return byId;
}

function buildCanonicalChartAxis(activeSeries: readonly ChartSeries[]): Reading[] {
  if (activeSeries.length <= 1) return [...(activeSeries[0]?.points ?? [])];
  const ordered: Reading[] = [];
  const seen = new Set<string>();
  const primary = activeSeries[0]?.points ?? [];
  for (const point of primary) {
    if (!seen.has(point.id)) {
      seen.add(point.id);
      ordered.push(point);
    }
  }
  for (let i = 1; i < activeSeries.length; i += 1) {
    const seriesPoints = activeSeries[i]?.points ?? [];
    for (const point of seriesPoints) {
      if (!seen.has(point.id)) {
        seen.add(point.id);
        ordered.push({ id: point.id, label: point.label, value: null });
      }
    }
  }
  return ordered;
}

function buildChartPlot(
  activeSeries: readonly ChartSeries[],
  axisPoints: readonly Reading[],
  seriesMaps: readonly Map<string, Reading>[],
) {
  const numeric = activeSeries.flatMap((s) =>
    s.points.flatMap((p) => (isFiniteReading(p.value) ? [p.value] : [])),
  );
  const lower = numeric.reduce((minimum, value) => Math.min(minimum, value), 0);
  const upper = numeric.reduce((maximum, value) => Math.max(maximum, value), 0);
  const magnitude = Math.max(1, Math.abs(lower), Math.abs(upper));
  const scaledLower = lower / magnitude;
  const range = upper / magnitude - scaledLower || 1;
  const xy = (v: number, i: number, total: number): readonly [number, number] => [
    8 + (224 * i) / Math.max(1, total - 1),
    67 - (60 * (v / magnitude - scaledLower)) / range,
  ];

  const multi = activeSeries.length > 1;
  const builtSeries: BuiltChartSeries[] = activeSeries.map((s, seriesIdx) => {
    let path = "";
    let start = true;
    const dots: { id: string; x: number; y: number }[] = [];
    const byId = seriesMaps[seriesIdx];
    const sourcePoints = multi
      ? axisPoints.map(
          (slot) => byId?.get(slot.id) ?? { id: slot.id, label: slot.label, value: null },
        )
      : s.points;
    const runs: { x: number; y: number }[][] = [];
    let currentRun: { x: number; y: number }[] = [];
    sourcePoints.forEach((p, i) => {
      if (!isFiniteReading(p.value)) {
        if (currentRun.length > 0) {
          runs.push(currentRun);
          currentRun = [];
        }
        start = true;
        return;
      }
      const [x, y] = xy(p.value, i, sourcePoints.length);
      path += `${(start ? "M" : "L") + x} ${y} `;
      start = false;
      dots.push({ id: p.id, x, y });
      currentRun.push({ x, y });
    });
    if (currentRun.length > 0) runs.push(currentRun);
    const areaPath = !multi
      ? runs
          .flatMap((run) => {
            const first = run[0];
            const last = run.at(-1);
            if (!first || !last || run.length < 2) return [];
            const seg = run.map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x} ${pt.y}`).join(" ");
            return [`${seg} L${last.x} 67 L${first.x} 67 Z`];
          })
          .join(" ")
      : "";
    return { ...s, path, areaPath, dots, colorSlot: (seriesIdx % 8) + 1 };
  });

  return { numeric, lower, upper, xy, builtSeries };
}

function buildChartTableData(
  axisPoints: readonly Reading[],
  builtSeries: readonly BuiltChartSeries[],
  seriesMaps: readonly Map<string, Reading>[],
  unit: string,
  locale: string | undefined,
  emptyLabel: string,
) {
  const formatPoint = (point: Reading | undefined) =>
    point && isFiniteReading(point.value)
      ? formatNumber(point.value, { locale, maximumFractionDigits: 20 })
      : emptyLabel;

  const seriesColumnId = (index: number, id: string) => `series-${index}-${id}`;

  const columns: DataColumn[] =
    builtSeries.length > 1
      ? [
          { id: "time", label: "Time" },
          ...builtSeries.map((s, index) => ({
            id: seriesColumnId(index, s.id),
            label: `${s.label} (${unit})`,
            numeric: true,
          })),
        ]
      : [
          { id: "time", label: "Time" },
          { id: "value", label: unit, numeric: true },
        ];

  if (builtSeries.length > 1) {
    const rows: DataRow[] = axisPoints.map((entry) => ({
      id: entry.id,
      cells: {
        time: entry.label,
        ...Object.fromEntries(
          builtSeries.map((s, index) => [
            seriesColumnId(index, s.id),
            formatPoint(seriesMaps[index]?.get(entry.id)),
          ]),
        ),
      },
    }));
    return { columns, rows };
  }

  const rows: DataRow[] = axisPoints.map((p) => ({
    id: p.id,
    cells: {
      time: p.label,
      value: formatPoint(p),
    },
  }));

  return { columns, rows };
}

function ChartRangeAxis({
  primaryPoints,
  hasNumeric,
  tick,
  tickIndex,
  missingIndex,
  xy,
  emptyLabel,
}: {
  primaryPoints: readonly Reading[];
  hasNumeric: boolean;
  tick: Reading | undefined;
  tickIndex: number;
  missingIndex: number;
  xy: (v: number, i: number, total: number) => readonly [number, number];
  emptyLabel: string;
}) {
  const tickPosition = (index: number) =>
    cssVars({
      "--yg-chart-tick-position": `${(100 * xy(0, index, primaryPoints.length)[0]) / 240}%`,
    });

  return (
    <div
      className="yg-chart-range"
      data-dense={primaryPoints.length <= 7 || undefined}
      style={
        primaryPoints.length <= 7 && tick
          ? cssVars({
              "--yg-chart-before": tickIndex - 0.5,
              "--yg-chart-after": primaryPoints.length - 1 - tickIndex - 0.5,
            })
          : undefined
      }
      aria-hidden="true"
    >
      {primaryPoints.length <= 7 && hasNumeric ? (
        primaryPoints.map((point, index) => {
          const isMissing = !isFiniteReading(point.value);
          const isInteriorTarget = index === tickIndex && tick;
          return (
            <span
              key={point.id}
              className={
                isInteriorTarget ? "yg-chart-interior-tick yg-chart-tick" : "yg-chart-tick"
              }
            >
              {point.label}
              {isMissing && <small>{emptyLabel}</small>}
            </span>
          );
        })
      ) : (
        <>
          <span>{primaryPoints[0]?.label}</span>
          {tick && hasNumeric && (
            <span className="yg-chart-interior-tick" style={tickPosition(tickIndex)}>
              {tick.label}
              {missingIndex >= 0 && <small>{emptyLabel}</small>}
            </span>
          )}
          <span>{primaryPoints.length > 1 ? primaryPoints.at(-1)?.label : undefined}</span>
        </>
      )}
    </div>
  );
}

function SparklineFigure({
  id,
  title,
  series,
  unit,
  builtSeries,
  className,
}: {
  id: string;
  title: string;
  series: string;
  unit: string;
  builtSeries: readonly BuiltChartSeries[];
  className: string | undefined;
}) {
  const sparklineSeriesLabel =
    builtSeries.length > 1
      ? builtSeries.map((entry) => entry.label).join(", ")
      : (builtSeries[0]?.label ?? series);
  return (
    <figure className={cx("yg-chart yg-chart-sparkline", className)} aria-labelledby={id}>
      <figcaption id={id} className="yg-sr-only">
        {title} — {sparklineSeriesLabel} ({unit})
      </figcaption>
      <svg viewBox="0 0 240 76" preserveAspectRatio="none" aria-hidden="true">
        {builtSeries.map((s) => (
          <path
            key={s.id}
            className="yg-chart-line"
            data-series={s.colorSlot}
            d={s.path}
            fill="none"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </figure>
  );
}

export function Chart({
  title,
  series,
  seriesList,
  unit,
  points,
  candles,
  priceMarkers,
  highlightedMarkerId,
  activeCandleIndex,
  onActiveCandleChange,
  showEma = true,
  pricePrecision,
  source,
  asOf,
  timeLabel,
  locale,
  emptyLabel = "No reading",
  presentation = "line",
  className,
}: Observation & {
  title: string;
  series: string;
  seriesList?: readonly ChartSeries[];
  unit: string;
  points: Reading[];
  candles?: readonly ChartCandle[];
  priceMarkers?: readonly ChartPriceMarker[];
  highlightedMarkerId?: string | null;
  activeCandleIndex?: number | null;
  onActiveCandleChange?: (candle: ChartCandle | null, index: number | null) => void;
  showEma?: boolean;
  pricePrecision?: number;
  locale?: string;
  emptyLabel?: string;
  presentation?: "line" | "sparkline" | "ohlc";
  className?: string;
}) {
  const id = useId();

  if (presentation === "ohlc" && candles && candles.length > 0) {
    return (
      <OhlcChartFigure
        id={id}
        title={title}
        series={series}
        unit={unit}
        candles={candles}
        priceMarkers={priceMarkers ?? []}
        highlightedMarkerId={highlightedMarkerId}
        activeCandleIndex={activeCandleIndex}
        onActiveCandleChange={onActiveCandleChange}
        showEma={showEma}
        pricePrecision={pricePrecision}
        source={source}
        asOf={asOf}
        timeLabel={timeLabel}
        locale={locale}
        emptyLabel={emptyLabel}
        className={className}
      />
    );
  }

  const activeSeries: readonly ChartSeries[] =
    seriesList && seriesList.length > 0 ? seriesList : [{ id: "primary", label: series, points }];
  const axisPoints = buildCanonicalChartAxis(activeSeries);
  const seriesMaps = activeSeries.map((s) => buildFirstSeenPointMap(s.points));
  const { numeric, lower, upper, xy, builtSeries } = buildChartPlot(
    activeSeries,
    axisPoints,
    seriesMaps,
  );

  if (presentation === "sparkline") {
    return (
      <SparklineFigure
        id={id}
        title={title}
        series={series}
        unit={unit}
        builtSeries={builtSeries}
        className={className}
      />
    );
  }

  const interior = axisPoints.slice(1, -1);
  const missingIndex = interior.findIndex((point) => !isFiniteReading(point.value));
  const tickIndex = (missingIndex < 0 ? Math.floor(interior.length / 2) : missingIndex) + 1;
  const tick = axisPoints.length > 2 ? axisPoints[tickIndex] : undefined;
  const tableData = buildChartTableData(
    axisPoints,
    builtSeries,
    seriesMaps,
    unit,
    locale,
    emptyLabel,
  );

  return (
    <figure className={cx("yg-chart", className)} aria-labelledby={id}>
      <figcaption id={id}>
        <Heading level={3}>{title}</Heading>
        <div className="yg-chart-legends">
          {builtSeries.map((s) => (
            <Legend key={s.id} label={`${s.label} (${unit})`} seriesIndex={s.colorSlot} />
          ))}
        </div>
      </figcaption>
      <div className="yg-chart-plot">
        <div className="yg-chart-scale" aria-hidden="true">
          {numeric.length > 0 && (
            <>
              <span>{formatNumber(upper, { locale })}</span>
              <span>{formatNumber(lower, { locale })}</span>
            </>
          )}
        </div>
        <svg viewBox="0 0 240 76" preserveAspectRatio="none" aria-hidden="true">
          <g className="yg-chart-grid">
            <path d="M8 7H232 M8 37H232 M8 67H232" vectorEffect="non-scaling-stroke" />
          </g>
          {builtSeries.map((s) => (
            <g key={s.id} data-series={s.colorSlot}>
              {s.areaPath && (
                <path className="yg-chart-area" data-series={s.colorSlot} d={s.areaPath} />
              )}
              <path
                className="yg-chart-line"
                data-series={s.colorSlot}
                d={s.path}
                fill="none"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {s.dots.map((p) => (
                <circle
                  key={p.id}
                  cx={p.x}
                  cy={p.y}
                  r="0.15"
                  className="yg-chart-point"
                  data-series={s.colorSlot}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          ))}
        </svg>
        {numeric.length === 0 && (
          <span className="yg-chart-empty">
            {emptyLabel === "No reading" ? "No readings" : emptyLabel}
          </span>
        )}
        <ChartRangeAxis
          primaryPoints={axisPoints}
          hasNumeric={numeric.length > 0}
          tick={tick}
          tickIndex={tickIndex}
          missingIndex={missingIndex}
          xy={xy}
          emptyLabel={emptyLabel}
        />
      </div>
      <p className="yg-meta">
        {source} · <time dateTime={asOf}>{timeLabel ?? asOf}</time>
      </p>
      <details>
        <summary>View readings</summary>
        <Stack>
          <DataTable
            caption={builtSeries.length > 1 ? title : series}
            locale={locale}
            emptyLabel={emptyLabel}
            columns={tableData.columns}
            rows={tableData.rows}
          />
        </Stack>
      </details>
    </figure>
  );
}

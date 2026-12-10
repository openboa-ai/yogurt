"use client";
import { type ReactNode, useId, useState } from "react";
import { formatCurrencyParts, formatDelta, formatNumber } from "../foundation/format.js";
import { cssVars, cx, Heading, Stack } from "../foundation/foundation.js";

export interface Fact {
  id: string;
  label: string;
  value: ReactNode;
  unit?: string;
}

export interface Observation {
  source: string;
  asOf: string;
  timeLabel?: string;
}

export function RecordFacts({
  title,
  facts,
  source,
  asOf,
  timeLabel,
  className,
}: Observation & { title?: string; facts: Fact[]; className?: string }) {
  return (
    <section className={cx("yg-facts", className)}>
      {title && <Heading level={3}>{title}</Heading>}
      <dl>
        {facts.map((f) => (
          <div key={f.id}>
            <dt>{f.label}</dt>
            <dd>
              {f.value}
              {f.unit ? ` ${f.unit}` : ""}
            </dd>
          </div>
        ))}
      </dl>
      <p className="yg-meta">
        {source} · <time dateTime={asOf}>{timeLabel ?? asOf}</time>
      </p>
    </section>
  );
}

export type DataColumnKind = "identity" | "text" | "numeric" | "role" | "actions";

export interface DataColumn {
  id: string;
  label: string;
  kind?: DataColumnKind;
  align?: "start" | "end";
  numeric?: boolean;
  sortValue?: (row: DataRow) => string | number | null | undefined;
}

export interface DataRow {
  id: string;
  cells: Record<string, ReactNode>;
}

export function Table({
  caption,
  className,
  children,
}: {
  caption: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cx("yg-table-scroll", className)} tabIndex={0} aria-label={caption}>
      <table className="yg-table">
        <caption>{caption}</caption>
        {children}
      </table>
    </section>
  );
}

type TableSort = { id: string; descending: boolean };

function compareSortValues(
  x: string | number | null | undefined,
  y: string | number | null | undefined,
  locale: string | undefined,
  descending: boolean,
) {
  if (x == null) return y == null ? 0 : 1;
  if (y == null) return -1;
  const comparison =
    typeof x === "number" && typeof y === "number"
      ? x - y
      : String(x).localeCompare(String(y), locale, { numeric: true });
  return descending ? -comparison : comparison;
}

function columnMeta(column: DataColumn) {
  const isNumeric = column.numeric ?? column.kind === "numeric";
  const align = column.align ?? (isNumeric || column.kind === "actions" ? "end" : "start");
  return { isNumeric, align };
}

function headerAriaSort(
  column: DataColumn,
  sort: TableSort | undefined,
): "ascending" | "descending" | undefined {
  if (sort?.id !== column.id || !column.sortValue) return undefined;
  return sort.descending ? "descending" : "ascending";
}

function headerSortSymbol(columnId: string, sort: TableSort | undefined) {
  if (sort?.id !== columnId) return "↕";
  return sort.descending ? "↓" : "↑";
}

export function DataTable({
  caption,
  columns,
  rows,
  locale,
  emptyLabel = "No reading",
  className,
}: {
  caption: string;
  columns: DataColumn[];
  rows: DataRow[];
  locale?: string;
  emptyLabel?: string;
  className?: string;
}) {
  const [sort, setSort] = useState<TableSort>();
  const getSortValue = columns.find((column) => column.id === sort?.id)?.sortValue;
  const ordered =
    getSortValue && sort
      ? [...rows].sort((a, b) =>
          compareSortValues(getSortValue(a), getSortValue(b), locale, sort.descending),
        )
      : rows;
  return (
    <Table caption={caption} className={className}>
      <thead>
        <tr>
          {columns.map((c) => {
            const { isNumeric, align } = columnMeta(c);
            return (
              <th
                key={c.id}
                scope="col"
                data-kind={c.kind}
                data-align={align}
                data-numeric={isNumeric || undefined}
                aria-sort={headerAriaSort(c, sort)}
              >
                {c.sortValue ? (
                  <button
                    type="button"
                    className="yg-table-sort"
                    onClick={() =>
                      setSort((last) => ({
                        id: c.id,
                        descending: last?.id === c.id && !last.descending,
                      }))
                    }
                  >
                    {c.label}
                    <span aria-hidden="true">{headerSortSymbol(c.id, sort)}</span>
                  </button>
                ) : (
                  c.label
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {ordered.map((r) => (
          <tr key={r.id}>
            {columns.map((c) => {
              const { isNumeric, align } = columnMeta(c);
              return (
                <td
                  key={c.id}
                  data-kind={c.kind}
                  data-align={align}
                  data-numeric={isNumeric || undefined}
                >
                  {r.cells[c.id] ?? emptyLabel}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

export function Legend({ label, seriesIndex = 1 }: { label: string; seriesIndex?: number }) {
  return (
    <span className="yg-legend" data-series={((seriesIndex - 1) % 8) + 1}>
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
  dots: { id: string; x: number; y: number }[];
  colorSlot: number;
};

function isFiniteReading(value: number | null): value is number {
  return value !== null && Number.isFinite(value);
}

function buildChartPlot(activeSeries: readonly ChartSeries[]) {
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

  const builtSeries: BuiltChartSeries[] = activeSeries.map((s, seriesIdx) => {
    let path = "";
    let start = true;
    const dots: { id: string; x: number; y: number }[] = [];
    s.points.forEach((p, i) => {
      if (!isFiniteReading(p.value)) {
        start = true;
        return;
      }
      const [x, y] = xy(p.value, i, s.points.length);
      path += `${(start ? "M" : "L") + x} ${y} `;
      start = false;
      dots.push({ id: p.id, x, y });
    });
    return { ...s, path, dots, colorSlot: (seriesIdx % 8) + 1 };
  });

  return { numeric, lower, upper, xy, builtSeries };
}

function buildChartTableData(
  primaryPoints: readonly Reading[],
  builtSeries: readonly BuiltChartSeries[],
  unit: string,
  locale: string | undefined,
  emptyLabel: string,
) {
  const formatPoint = (point: Reading | undefined) =>
    point && isFiniteReading(point.value)
      ? formatNumber(point.value, { locale, maximumFractionDigits: 20 })
      : emptyLabel;

  const columns: DataColumn[] =
    builtSeries.length > 1
      ? [
          { id: "time", label: "Time" },
          ...builtSeries.map((s) => ({
            id: s.id,
            label: `${s.label} (${unit})`,
            numeric: true,
          })),
        ]
      : [
          { id: "time", label: "Time" },
          { id: "value", label: unit, numeric: true },
        ];

  const rows: DataRow[] = primaryPoints.map((p, idx) => ({
    id: p.id,
    cells:
      builtSeries.length > 1
        ? {
            time: p.label,
            ...Object.fromEntries(builtSeries.map((s) => [s.id, formatPoint(s.points[idx])])),
          }
        : {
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
}: {
  primaryPoints: readonly Reading[];
  hasNumeric: boolean;
  tick: Reading | undefined;
  tickIndex: number;
  missingIndex: number;
  xy: (v: number, i: number, total: number) => readonly [number, number];
}) {
  const tickPosition = (index: number) =>
    cssVars({
      "--yg-chart-tick-position": `${(100 * xy(0, index, primaryPoints.length)[0]) / 240}%`,
    });

  return (
    <div
      className="yg-chart-range"
      data-dense={primaryPoints.length <= 7 || undefined}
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
              style={isInteriorTarget ? tickPosition(index) : undefined}
            >
              {point.label}
              {isMissing && <small>No reading</small>}
            </span>
          );
        })
      ) : (
        <>
          <span>{primaryPoints[0]?.label}</span>
          {tick && hasNumeric && (
            <span className="yg-chart-interior-tick" style={tickPosition(tickIndex)}>
              {tick.label}
              {missingIndex >= 0 && <small>No reading</small>}
            </span>
          )}
          <span>{primaryPoints.length > 1 ? primaryPoints.at(-1)?.label : undefined}</span>
        </>
      )}
    </div>
  );
}

export function Chart({
  title,
  series,
  seriesList,
  unit,
  points,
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
  locale?: string;
  emptyLabel?: string;
  presentation?: "line" | "sparkline";
  className?: string;
}) {
  const id = useId();
  const activeSeries: readonly ChartSeries[] =
    seriesList && seriesList.length > 0 ? seriesList : [{ id: "primary", label: series, points }];
  const primaryPoints = activeSeries[0]?.points ?? points;
  const { numeric, lower, upper, xy, builtSeries } = buildChartPlot(activeSeries);

  if (presentation === "sparkline") {
    return (
      <figure className={cx("yg-chart yg-chart-sparkline", className)} aria-labelledby={id}>
        <figcaption id={id} className="yg-sr-only">
          {title} — {series} ({unit})
        </figcaption>
        <svg viewBox="0 0 240 76" preserveAspectRatio="none" aria-hidden="true">
          {builtSeries.map((s) => (
            <path
              key={s.id}
              className="yg-chart-line"
              data-series={s.colorSlot}
              d={s.path}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </figure>
    );
  }

  const interior = primaryPoints.slice(1, -1);
  const missingIndex = interior.findIndex((point) => !isFiniteReading(point.value));
  const tickIndex = (missingIndex < 0 ? Math.floor(interior.length / 2) : missingIndex) + 1;
  const tick = primaryPoints.length > 2 ? primaryPoints[tickIndex] : undefined;
  const tableData = buildChartTableData(primaryPoints, builtSeries, unit, locale, emptyLabel);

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
              <span>{formatNumber(upper)}</span>
              <span>{formatNumber(lower)}</span>
            </>
          )}
        </div>
        <svg viewBox="0 0 240 76" preserveAspectRatio="none" aria-hidden="true">
          <g className="yg-chart-grid">
            <path d="M8 7H232 M8 37H232 M8 67H232" vectorEffect="non-scaling-stroke" />
          </g>
          {builtSeries.map((s) => (
            <g key={s.id} data-series={s.colorSlot}>
              <path
                className="yg-chart-line"
                data-series={s.colorSlot}
                d={s.path}
                fill="none"
                strokeWidth="2"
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
        {numeric.length === 0 && <span className="yg-chart-empty">No readings</span>}
        <ChartRangeAxis
          primaryPoints={primaryPoints}
          hasNumeric={numeric.length > 0}
          tick={tick}
          tickIndex={tickIndex}
          missingIndex={missingIndex}
          xy={xy}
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

export function MetricValue({
  value,
  currency,
  locale,
  splitDecimals = false,
  minimumFractionDigits,
  maximumFractionDigits,
  signDisplay,
  className,
}: {
  value: number | string;
  currency?: string;
  locale?: string;
  splitDecimals?: boolean;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  signDisplay?: Intl.NumberFormatOptions["signDisplay"];
  className?: string;
}) {
  if (typeof value === "number" && currency) {
    const parts = formatCurrencyParts(value, currency, {
      locale,
      minimumFractionDigits,
      maximumFractionDigits,
      signDisplay,
    });
    return (
      <span className={cx("yg-metric-value", className)} data-tabular="true">
        <span>
          {parts.sign}
          {parts.currency}
          {parts.integer}
        </span>
        {parts.fraction && (
          <span className={splitDecimals ? "yg-metric-fraction" : undefined}>
            {parts.decimal}
            {parts.fraction}
          </span>
        )}
        {parts.suffix && <span>{parts.suffix}</span>}
      </span>
    );
  }
  const formatted =
    typeof value === "number"
      ? formatNumber(value, { locale, minimumFractionDigits, maximumFractionDigits, signDisplay })
      : value;
  return (
    <span className={cx("yg-metric-value", className)} data-tabular="true">
      {formatted}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  currency,
  locale,
  splitDecimals = true,
  delta,
  deltaStyle = "percent",
  detail,
  sparkline,
  className,
}: {
  label: string;
  value: number | string;
  currency?: string;
  locale?: string;
  splitDecimals?: boolean;
  delta?: number;
  deltaStyle?: "percent" | "decimal" | "currency";
  detail?: string;
  sparkline?: readonly number[];
  className?: string;
}) {
  const deltaInfo =
    delta !== undefined ? formatDelta(delta, { locale, style: deltaStyle, currency }) : null;

  const finiteSpark = sparkline?.filter(Number.isFinite) ?? [];
  const sparkPath =
    finiteSpark.length > 1
      ? (() => {
          const min = Math.min(...finiteSpark);
          const max = Math.max(...finiteSpark);
          const span = max - min || 1;
          return finiteSpark
            .map((v, i) => {
              const x = (i / (finiteSpark.length - 1)) * 120;
              const y = 26 - ((v - min) / span) * 22;
              return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
            })
            .join(" ");
        })()
      : null;

  return (
    <section className={cx("yg-metric-card", className)}>
      <header className="yg-metric-head">
        <span className="yg-metric-label">{label}</span>
        {deltaInfo && (
          <span className="yg-metric-delta" data-direction={deltaInfo.direction}>
            {deltaInfo.text}
          </span>
        )}
      </header>
      <div className="yg-metric-body">
        <MetricValue
          value={value}
          currency={currency}
          locale={locale}
          splitDecimals={splitDecimals}
        />
        {sparkPath && (
          <svg className="yg-metric-spark" viewBox="0 0 120 30" aria-hidden="true">
            <path
              d={sparkPath}
              fill="none"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      {detail && <span className="yg-help">{detail}</span>}
    </section>
  );
}

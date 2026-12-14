"use client";
import { type ReactNode, useId, useState } from "react";
import { formatCurrencyParts, formatDelta, formatNumber } from "../foundation/format.js";
import { cssVars, cx, Heading, Icon, Stack } from "../foundation/foundation.js";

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

export type TableProps =
  | {
      caption: string;
      className?: string;
      children: ReactNode;
      columns?: undefined;
      rows?: undefined;
      locale?: undefined;
      emptyLabel?: undefined;
    }
  | {
      caption: string;
      columns: DataColumn[];
      rows: DataRow[];
      locale?: string;
      emptyLabel?: string;
      className?: string;
      children?: undefined;
    };

function TableFrame({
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

export function Table(props: TableProps) {
  if (props.columns && props.rows) {
    return (
      <DataTable
        caption={props.caption}
        columns={props.columns}
        rows={props.rows}
        locale={props.locale}
        emptyLabel={props.emptyLabel}
        className={props.className}
      />
    );
  }
  return (
    <TableFrame caption={props.caption} className={props.className}>
      {props.children}
    </TableFrame>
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
    <TableFrame caption={caption} className={className}>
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
                    <span className="yg-table-sort-glyph" aria-hidden="true">
                      <Icon name="up" size={14} />
                      <Icon name="down" size={14} />
                    </span>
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
    </TableFrame>
  );
}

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
    sourcePoints.forEach((p, i) => {
      if (!isFiniteReading(p.value)) {
        start = true;
        return;
      }
      const [x, y] = xy(p.value, i, sourcePoints.length);
      path += `${(start ? "M" : "L") + x} ${y} `;
      start = false;
      dots.push({ id: p.id, x, y });
    });
    return { ...s, path, dots, colorSlot: (seriesIdx % 8) + 1 };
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
  const axisPoints = buildCanonicalChartAxis(activeSeries);
  const seriesMaps = activeSeries.map((s) => buildFirstSeenPointMap(s.points));
  const { numeric, lower, upper, xy, builtSeries } = buildChartPlot(
    activeSeries,
    axisPoints,
    seriesMaps,
  );

  if (presentation === "sparkline") {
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

interface SparklineGeometry {
  path: string | null;
  dots: { key: string; x: number; y: number }[];
}

function findFiniteRange(values: readonly number[]): { min: number; max: number } {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const entry of values) {
    if (entry < min) min = entry;
    if (entry > max) max = entry;
  }
  return { min, max };
}

function buildSparklineGeometry(
  values?: readonly (number | null | undefined)[],
): SparklineGeometry {
  if (!values || values.length === 0) return { path: null, dots: [] };
  const finiteValues = values.filter(
    (entry): entry is number => typeof entry === "number" && Number.isFinite(entry),
  );
  if (finiteValues.length === 0) return { path: null, dots: [] };
  const { min, max } = findFiniteRange(finiteValues);
  const span = max - min || 1;
  const denom = Math.max(1, values.length - 1);
  const segments: string[] = [];
  const dots: { key: string; x: number; y: number }[] = [];
  let run: { x: number; y: number; index: number }[] = [];

  const flush = () => {
    if (run.length === 1 && run[0]) {
      dots.push({ key: `dot-${run[0].index}`, x: run[0].x, y: run[0].y });
    } else if (run.length > 1) {
      segments.push(
        run
          .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
          .join(" "),
      );
    }
    run = [];
  };

  for (let i = 0; i < values.length; i += 1) {
    const entry = values[i];
    if (typeof entry === "number" && Number.isFinite(entry)) {
      const x = values.length === 1 ? 60 : (i / denom) * 120;
      const y = 26 - ((entry - min) / span) * 22;
      run.push({ x, y, index: i });
    } else {
      flush();
    }
  }
  flush();

  return {
    path: segments.length > 0 ? segments.join(" ") : null,
    dots,
  };
}

function resolveMetricValue(
  value: number | string | null | undefined,
  unavailable?: string,
): number | string | null {
  if (unavailable || value === null || value === undefined) return null;
  if (typeof value === "number" && !Number.isFinite(value)) return null;
  return value;
}

function MetricSparklineSvg({ spark }: { spark: SparklineGeometry }) {
  if (!spark.path && spark.dots.length === 0) return null;
  return (
    <svg className="yg-metric-spark" viewBox="0 0 120 30" aria-hidden="true">
      {spark.path && (
        <path
          d={spark.path}
          fill="none"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {spark.dots.map((pt) => (
        <circle key={pt.key} className="yg-metric-spark-dot" cx={pt.x} cy={pt.y} r="1.75" />
      ))}
    </svg>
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
  source,
  asOf,
  unavailable,
  className,
}: {
  label: string;
  value: number | string | null | undefined;
  currency?: string;
  locale?: string;
  splitDecimals?: boolean;
  delta?: number;
  deltaStyle?: "percent" | "decimal" | "currency";
  detail?: string;
  sparkline?: readonly (number | null | undefined)[];
  source?: string;
  asOf?: string;
  unavailable?: string;
  className?: string;
}) {
  const resolvedValue = resolveMetricValue(value, unavailable);
  const isUnavailable = resolvedValue === null;
  const deltaInfo =
    !isUnavailable && delta !== undefined && Number.isFinite(delta)
      ? formatDelta(delta, { locale, style: deltaStyle, currency })
      : null;
  const spark = isUnavailable ? { path: null, dots: [] } : buildSparklineGeometry(sparkline);
  const provenanceParts = [source, asOf].filter(Boolean);
  const footerDetail = unavailable ?? detail;

  return (
    <section
      className={cx("yg-metric-card", className)}
      data-unavailable={isUnavailable ? "true" : undefined}
    >
      <header className="yg-metric-head">
        <span className="yg-metric-label">{label}</span>
        {deltaInfo && (
          <span className="yg-metric-delta" data-direction={deltaInfo.direction}>
            {deltaInfo.text}
          </span>
        )}
      </header>
      <div className="yg-metric-body">
        {resolvedValue === null ? (
          <span
            className="yg-metric-value"
            data-unavailable="true"
            title={unavailable ?? "Unavailable"}
          >
            {"\u2014"}
          </span>
        ) : (
          <MetricValue
            value={resolvedValue}
            currency={currency}
            locale={locale}
            splitDecimals={splitDecimals}
          />
        )}
        <MetricSparklineSvg spark={spark} />
      </div>
      {footerDetail && <span className="yg-help">{footerDetail}</span>}
      {provenanceParts.length > 0 && (
        <footer className="yg-metric-provenance">{provenanceParts.join(" · ")}</footer>
      )}
    </section>
  );
}

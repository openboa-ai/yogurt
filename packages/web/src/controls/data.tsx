"use client";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { cx, Heading, Stack } from "../foundation/foundation.js";
import { formatCurrencyParts, formatDelta, formatNumber } from "../foundation/format.js";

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
              {f.unit ? " " + f.unit : ""}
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
    <div
      className={cx("yg-table-scroll", className)}
      role="region"
      aria-label={caption}
      tabIndex={0}
    >
      <table className="yg-table">
        <caption>{caption}</caption>
        {children}
      </table>
    </div>
  );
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
  const [sort, setSort] = useState<{ id: string; descending: boolean }>();
  const valueOf = columns.find((column) => column.id === sort?.id)?.sortValue;
  const ordered =
    valueOf && sort
      ? [...rows].sort((a, b) => {
          const x = valueOf(a);
          const y = valueOf(b);
          if (x == null) return y == null ? 0 : 1;
          if (y == null) return -1;
          const comparison =
            typeof x === "number" && typeof y === "number"
              ? x - y
              : String(x).localeCompare(String(y), locale, { numeric: true });
          return sort.descending ? -comparison : comparison;
        })
      : rows;
  const colMeta = (c: DataColumn) => {
    const isNumeric = c.numeric ?? c.kind === "numeric";
    const align = c.align ?? (isNumeric || c.kind === "actions" ? "end" : "start");
    return { isNumeric, align };
  };
  return (
    <Table caption={caption} className={className}>
      <thead>
        <tr>
          {columns.map((c) => {
            const { isNumeric, align } = colMeta(c);
            return (
              <th
                key={c.id}
                scope="col"
                data-kind={c.kind}
                data-align={align}
                data-numeric={isNumeric || undefined}
                aria-sort={
                  sort?.id === c.id && c.sortValue
                    ? sort.descending
                      ? "descending"
                      : "ascending"
                    : undefined
                }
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
                    <span aria-hidden="true">
                      {sort?.id === c.id ? (sort.descending ? "↓" : "↑") : "↕"}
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
              const { isNumeric, align } = colMeta(c);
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

export function Legend({
  label,
  seriesIndex = 1,
}: {
  label: string;
  seriesIndex?: number;
}) {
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
  const numeric = activeSeries.flatMap((s) =>
    s.points.flatMap((p) => (p.value !== null && Number.isFinite(p.value) ? [p.value] : [])),
  );
  const lower = numeric.reduce((minimum, value) => Math.min(minimum, value), 0);
  const upper = numeric.reduce((maximum, value) => Math.max(maximum, value), 0);
  const magnitude = Math.max(1, Math.abs(lower), Math.abs(upper));
  const scaledLower = lower / magnitude;
  const range = upper / magnitude - scaledLower || 1;
  const xy = (v: number, i: number, total: number) => [
    8 + (224 * i) / Math.max(1, total - 1),
    67 - (60 * (v / magnitude - scaledLower)) / range,
  ];

  const builtSeries = activeSeries.map((s, seriesIdx) => {
    let path = "";
    let start = true;
    const dots: { id: string; x: number; y: number }[] = [];
    s.points.forEach((p, i) => {
      if (p.value === null || !Number.isFinite(p.value)) {
        start = true;
        return;
      }
      const [x, y] = xy(p.value, i, s.points.length);
      path += (start ? "M" : "L") + x + " " + y + " ";
      start = false;
      dots.push({ id: p.id, x, y });
    });
    return { ...s, path, dots, colorSlot: (seriesIdx % 8) + 1 };
  });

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
  const missingIndex = interior.findIndex((point) => point.value === null || !Number.isFinite(point.value));
  const tickIndex = (missingIndex < 0 ? Math.floor(interior.length / 2) : missingIndex) + 1;
  const tick = primaryPoints.length > 2 ? primaryPoints[tickIndex] : undefined;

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
        <div className="yg-chart-range" data-dense={primaryPoints.length <= 7 || undefined} aria-hidden="true">
          {primaryPoints.length <= 7 && numeric.length > 0 ? (
            primaryPoints.map((point, index) => {
              const isMissing = point.value === null || !Number.isFinite(point.value);
              const isInteriorTarget = index === tickIndex && tick;
              return (
                <span
                  key={point.id}
                  className={isInteriorTarget ? "yg-chart-interior-tick yg-chart-tick" : "yg-chart-tick"}
                  style={
                    isInteriorTarget
                      ? ({ "--yg-chart-tick-position": `${(100 * xy(0, index, primaryPoints.length)[0]) / 240}%` } as CSSProperties)
                      : undefined
                  }
                >
                  {point.label}
                  {isMissing && <small>No reading</small>}
                </span>
              );
            })
          ) : (
            <>
              <span>{primaryPoints[0]?.label}</span>
              {tick && numeric.length > 0 && (
                <span
                  className="yg-chart-interior-tick"
                  style={
                    {
                      "--yg-chart-tick-position": `${(100 * xy(0, tickIndex, primaryPoints.length)[0]) / 240}%`,
                    } as CSSProperties
                  }
                >
                  {tick.label}
                  {missingIndex >= 0 && <small>No reading</small>}
                </span>
              )}
              <span>{primaryPoints.length > 1 ? primaryPoints.at(-1)?.label : undefined}</span>
            </>
          )}
        </div>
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
            columns={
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
                  ]
            }
            rows={primaryPoints.map((p, idx) => ({
              id: p.id,
              cells:
                builtSeries.length > 1
                  ? {
                      time: p.label,
                      ...Object.fromEntries(
                        builtSeries.map((s) => {
                          const pt = s.points[idx];
                          return [
                            s.id,
                            pt && pt.value !== null && Number.isFinite(pt.value)
                              ? formatNumber(pt.value, { locale, maximumFractionDigits: 20 })
                              : emptyLabel,
                          ];
                        }),
                      ),
                    }
                  : {
                      time: p.label,
                      value:
                        p.value !== null && Number.isFinite(p.value)
                          ? formatNumber(p.value, { locale, maximumFractionDigits: 20 })
                          : emptyLabel,
                    },
            }))}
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
        <span>{parts.sign}{parts.currency}{parts.integer}</span>
        {parts.fraction && (
          <span className={splitDecimals ? "yg-metric-fraction" : undefined}>
            {parts.decimal}{parts.fraction}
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
    delta !== undefined
      ? formatDelta(delta, { locale, style: deltaStyle, currency })
      : null;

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
            <path d={sparkPath} fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      {detail && <span className="yg-help">{detail}</span>}
    </section>
  );
}

"use client";
import { formatCurrencyParts, formatDelta, formatNumber } from "../foundation/format.js";
import { cx } from "../foundation/foundation.js";
import { ChangedInk } from "../foundation/ink-arrival.js";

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
          <ChangedInk>{parts.integer}</ChangedInk>
        </span>
        {parts.fraction && (
          <span className={splitDecimals ? "yg-metric-fraction" : undefined}>
            {parts.decimal}
            <ChangedInk>{parts.fraction}</ChangedInk>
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
      <ChangedInk>{formatted}</ChangedInk>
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
            <ChangedInk>{deltaInfo.text}</ChangedInk>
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

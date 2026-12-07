"use client";
import {
  Heading,
  Stack,
  cx
} from "./chunk-JVQ4C7XV.js";

// packages/web/src/foundation/format.ts
var MINUS_SIGN = "\u2212";
function normalizeSignedZero(value) {
  return Object.is(value, -0) || value === 0 ? 0 : value;
}
function hasRoundedNonZeroMagnitude(formatter, value) {
  const clean = normalizeSignedZero(value);
  if (clean === 0) return false;
  const resolved = formatter.resolvedOptions();
  const probeOptions = {
    style: resolved.style === "unit" ? "decimal" : resolved.style,
    useGrouping: false,
    numberingSystem: "latn"
  };
  if (probeOptions.style === "currency" && resolved.currency) {
    probeOptions.currency = resolved.currency;
  }
  if (resolved.minimumSignificantDigits !== void 0 || resolved.maximumSignificantDigits !== void 0) {
    if (resolved.minimumSignificantDigits !== void 0) {
      probeOptions.minimumSignificantDigits = resolved.minimumSignificantDigits;
    }
    if (resolved.maximumSignificantDigits !== void 0) {
      probeOptions.maximumSignificantDigits = resolved.maximumSignificantDigits;
    }
  } else {
    if (resolved.minimumIntegerDigits !== void 0) {
      probeOptions.minimumIntegerDigits = resolved.minimumIntegerDigits;
    }
    if (resolved.minimumFractionDigits !== void 0) {
      probeOptions.minimumFractionDigits = resolved.minimumFractionDigits;
    }
    if (resolved.maximumFractionDigits !== void 0) {
      probeOptions.maximumFractionDigits = resolved.maximumFractionDigits;
    }
  }
  const probe = new Intl.NumberFormat("en-US", probeOptions);
  return probe.formatToParts(Math.abs(clean)).some(
    (part) => (part.type === "integer" || part.type === "fraction") && /[1-9]/.test(part.value)
  );
}
function formatPartsWithTrueMinus(formatter, value) {
  const clean = normalizeSignedZero(value);
  const parts = formatter.formatToParts(clean);
  const hasNonZeroDigit = hasRoundedNonZeroMagnitude(formatter, clean);
  return parts.map((part) => {
    if (part.type === "minusSign") return hasNonZeroDigit ? MINUS_SIGN : "";
    if (part.type === "plusSign") return hasNonZeroDigit ? "+" : "";
    return part.value;
  }).join("");
}
function normalizeMinusSign(text) {
  return text.replace(/-/g, MINUS_SIGN);
}
function formatNumber(value, options) {
  if (!Number.isFinite(value)) return "\u2014";
  const { locale, ...intlOptions } = options ?? {};
  const formatter = new Intl.NumberFormat(locale, intlOptions);
  return formatPartsWithTrueMinus(formatter, value);
}
function formatCurrencyParts(value, currency, options) {
  if (!Number.isFinite(value)) {
    return { raw: "\u2014", sign: "", currency: "", integer: "\u2014", decimal: "", fraction: "", suffix: "" };
  }
  const formatter = new Intl.NumberFormat(options?.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: options?.minimumFractionDigits,
    maximumFractionDigits: options?.maximumFractionDigits,
    signDisplay: options?.signDisplay
  });
  const clean = normalizeSignedZero(value);
  const parts = formatter.formatToParts(clean);
  const hasNonZeroDigit = hasRoundedNonZeroMagnitude(formatter, clean);
  let sign = "";
  let currencyPart = "";
  let integer = "";
  let decimal = "";
  let fraction = "";
  let suffix = "";
  let seenNumber = false;
  let seenDecimal = false;
  for (const part of parts) {
    switch (part.type) {
      case "minusSign":
        if (hasNonZeroDigit) sign += MINUS_SIGN;
        break;
      case "plusSign":
        if (hasNonZeroDigit) sign += "+";
        break;
      case "currency":
        if (seenNumber) suffix += part.value;
        else currencyPart += part.value;
        break;
      case "integer":
      case "group":
        seenNumber = true;
        integer += part.value;
        break;
      case "decimal":
        seenDecimal = true;
        decimal = part.value;
        break;
      case "fraction":
        fraction += part.value;
        break;
      case "literal":
        if (seenDecimal || seenNumber) suffix += part.value;
        else if (currencyPart) currencyPart += part.value;
        break;
      default:
        suffix += part.value;
        break;
    }
  }
  return {
    raw: `${sign}${currencyPart}${integer}${decimal}${fraction}${suffix}`,
    sign,
    currency: currencyPart,
    integer,
    decimal,
    fraction,
    suffix
  };
}
function formatDelta(value, options) {
  if (!Number.isFinite(value)) return { text: "\u2014", direction: "flat" };
  const clean = normalizeSignedZero(value);
  const formatter = new Intl.NumberFormat(options?.locale, {
    style: options?.style ?? "percent",
    currency: options?.currency,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
    signDisplay: clean === 0 ? "never" : "always"
  });
  const hasNonZero = hasRoundedNonZeroMagnitude(formatter, clean);
  const direction = !hasNonZero ? "flat" : clean > 0 ? "up" : "down";
  return { text: formatPartsWithTrueMinus(formatter, clean), direction };
}

// packages/web/src/controls/data.tsx
import { useId, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function RecordFacts({
  title,
  facts,
  source,
  asOf,
  timeLabel,
  className
}) {
  return /* @__PURE__ */ jsxs("section", { className: cx("yg-facts", className), children: [
    title && /* @__PURE__ */ jsx(Heading, { level: 3, children: title }),
    /* @__PURE__ */ jsx("dl", { children: facts.map((f) => /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("dt", { children: f.label }),
      /* @__PURE__ */ jsxs("dd", { children: [
        f.value,
        f.unit ? " " + f.unit : ""
      ] })
    ] }, f.id)) }),
    /* @__PURE__ */ jsxs("p", { className: "yg-meta", children: [
      source,
      " \xB7 ",
      /* @__PURE__ */ jsx("time", { dateTime: asOf, children: timeLabel ?? asOf })
    ] })
  ] });
}
function Table({
  caption,
  className,
  children
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cx("yg-table-scroll", className),
      role: "region",
      "aria-label": caption,
      tabIndex: 0,
      children: /* @__PURE__ */ jsxs("table", { className: "yg-table", children: [
        /* @__PURE__ */ jsx("caption", { children: caption }),
        children
      ] })
    }
  );
}
function DataTable({
  caption,
  columns,
  rows,
  locale,
  emptyLabel = "No reading",
  className
}) {
  const [sort, setSort] = useState();
  const valueOf = columns.find((column) => column.id === sort?.id)?.sortValue;
  const ordered = valueOf && sort ? [...rows].sort((a, b) => {
    const x = valueOf(a);
    const y = valueOf(b);
    if (x == null) return y == null ? 0 : 1;
    if (y == null) return -1;
    const comparison = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), locale, { numeric: true });
    return sort.descending ? -comparison : comparison;
  }) : rows;
  const colMeta = (c) => {
    const isNumeric = c.numeric ?? c.kind === "numeric";
    const align = c.align ?? (isNumeric || c.kind === "actions" ? "end" : "start");
    return { isNumeric, align };
  };
  return /* @__PURE__ */ jsxs(Table, { caption, className, children: [
    /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: columns.map((c) => {
      const { isNumeric, align } = colMeta(c);
      return /* @__PURE__ */ jsx(
        "th",
        {
          scope: "col",
          "data-kind": c.kind,
          "data-align": align,
          "data-numeric": isNumeric || void 0,
          "aria-sort": sort?.id === c.id && c.sortValue ? sort.descending ? "descending" : "ascending" : void 0,
          children: c.sortValue ? /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              className: "yg-table-sort",
              onClick: () => setSort((last) => ({
                id: c.id,
                descending: last?.id === c.id && !last.descending
              })),
              children: [
                c.label,
                /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: sort?.id === c.id ? sort.descending ? "\u2193" : "\u2191" : "\u2195" })
              ]
            }
          ) : c.label
        },
        c.id
      );
    }) }) }),
    /* @__PURE__ */ jsx("tbody", { children: ordered.map((r) => /* @__PURE__ */ jsx("tr", { children: columns.map((c) => {
      const { isNumeric, align } = colMeta(c);
      return /* @__PURE__ */ jsx(
        "td",
        {
          "data-kind": c.kind,
          "data-align": align,
          "data-numeric": isNumeric || void 0,
          children: r.cells[c.id] ?? emptyLabel
        },
        c.id
      );
    }) }, r.id)) })
  ] });
}
function Legend({
  label,
  seriesIndex = 1
}) {
  return /* @__PURE__ */ jsxs("span", { className: "yg-legend", "data-series": (seriesIndex - 1) % 8 + 1, children: [
    /* @__PURE__ */ jsx("i", { "aria-hidden": "true" }),
    label
  ] });
}
function Chart({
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
  className
}) {
  const id = useId();
  const activeSeries = seriesList && seriesList.length > 0 ? seriesList : [{ id: "primary", label: series, points }];
  const primaryPoints = activeSeries[0]?.points ?? points;
  const numeric = activeSeries.flatMap(
    (s) => s.points.flatMap((p) => p.value !== null && Number.isFinite(p.value) ? [p.value] : [])
  );
  const lower = numeric.reduce((minimum, value) => Math.min(minimum, value), 0);
  const upper = numeric.reduce((maximum, value) => Math.max(maximum, value), 0);
  const magnitude = Math.max(1, Math.abs(lower), Math.abs(upper));
  const scaledLower = lower / magnitude;
  const range = upper / magnitude - scaledLower || 1;
  const xy = (v, i, total) => [
    8 + 224 * i / Math.max(1, total - 1),
    67 - 60 * (v / magnitude - scaledLower) / range
  ];
  const builtSeries = activeSeries.map((s, seriesIdx) => {
    let path = "";
    let start = true;
    const dots = [];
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
    return { ...s, path, dots, colorSlot: seriesIdx % 8 + 1 };
  });
  if (presentation === "sparkline") {
    return /* @__PURE__ */ jsxs("figure", { className: cx("yg-chart yg-chart-sparkline", className), "aria-labelledby": id, children: [
      /* @__PURE__ */ jsxs("figcaption", { id, className: "yg-sr-only", children: [
        title,
        " \u2014 ",
        series,
        " (",
        unit,
        ")"
      ] }),
      /* @__PURE__ */ jsx("svg", { viewBox: "0 0 240 76", preserveAspectRatio: "none", "aria-hidden": "true", children: builtSeries.map((s) => /* @__PURE__ */ jsx(
        "path",
        {
          className: "yg-chart-line",
          "data-series": s.colorSlot,
          d: s.path,
          fill: "none",
          strokeWidth: "2",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          vectorEffect: "non-scaling-stroke"
        },
        s.id
      )) })
    ] });
  }
  const interior = primaryPoints.slice(1, -1);
  const missingIndex = interior.findIndex((point) => point.value === null || !Number.isFinite(point.value));
  const tickIndex = (missingIndex < 0 ? Math.floor(interior.length / 2) : missingIndex) + 1;
  const tick = primaryPoints.length > 2 ? primaryPoints[tickIndex] : void 0;
  return /* @__PURE__ */ jsxs("figure", { className: cx("yg-chart", className), "aria-labelledby": id, children: [
    /* @__PURE__ */ jsxs("figcaption", { id, children: [
      /* @__PURE__ */ jsx(Heading, { level: 3, children: title }),
      /* @__PURE__ */ jsx("div", { className: "yg-chart-legends", children: builtSeries.map((s) => /* @__PURE__ */ jsx(Legend, { label: `${s.label} (${unit})`, seriesIndex: s.colorSlot }, s.id)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "yg-chart-plot", children: [
      /* @__PURE__ */ jsx("div", { className: "yg-chart-scale", "aria-hidden": "true", children: numeric.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { children: formatNumber(upper) }),
        /* @__PURE__ */ jsx("span", { children: formatNumber(lower) })
      ] }) }),
      /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 240 76", preserveAspectRatio: "none", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsx("g", { className: "yg-chart-grid", children: /* @__PURE__ */ jsx("path", { d: "M8 7H232 M8 37H232 M8 67H232", vectorEffect: "non-scaling-stroke" }) }),
        builtSeries.map((s) => /* @__PURE__ */ jsxs("g", { "data-series": s.colorSlot, children: [
          /* @__PURE__ */ jsx(
            "path",
            {
              className: "yg-chart-line",
              "data-series": s.colorSlot,
              d: s.path,
              fill: "none",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              vectorEffect: "non-scaling-stroke"
            }
          ),
          s.dots.map((p) => /* @__PURE__ */ jsx(
            "circle",
            {
              cx: p.x,
              cy: p.y,
              r: "0.15",
              className: "yg-chart-point",
              "data-series": s.colorSlot,
              vectorEffect: "non-scaling-stroke"
            },
            p.id
          ))
        ] }, s.id))
      ] }),
      numeric.length === 0 && /* @__PURE__ */ jsx("span", { className: "yg-chart-empty", children: "No readings" }),
      /* @__PURE__ */ jsx("div", { className: "yg-chart-range", "data-dense": primaryPoints.length <= 7 || void 0, "aria-hidden": "true", children: primaryPoints.length <= 7 && numeric.length > 0 ? primaryPoints.map((point, index) => {
        const isMissing = point.value === null || !Number.isFinite(point.value);
        const isInteriorTarget = index === tickIndex && tick;
        return /* @__PURE__ */ jsxs(
          "span",
          {
            className: isInteriorTarget ? "yg-chart-interior-tick yg-chart-tick" : "yg-chart-tick",
            style: isInteriorTarget ? { "--yg-chart-tick-position": `${100 * xy(0, index, primaryPoints.length)[0] / 240}%` } : void 0,
            children: [
              point.label,
              isMissing && /* @__PURE__ */ jsx("small", { children: "No reading" })
            ]
          },
          point.id
        );
      }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { children: primaryPoints[0]?.label }),
        tick && numeric.length > 0 && /* @__PURE__ */ jsxs(
          "span",
          {
            className: "yg-chart-interior-tick",
            style: {
              "--yg-chart-tick-position": `${100 * xy(0, tickIndex, primaryPoints.length)[0] / 240}%`
            },
            children: [
              tick.label,
              missingIndex >= 0 && /* @__PURE__ */ jsx("small", { children: "No reading" })
            ]
          }
        ),
        /* @__PURE__ */ jsx("span", { children: primaryPoints.length > 1 ? primaryPoints.at(-1)?.label : void 0 })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "yg-meta", children: [
      source,
      " \xB7 ",
      /* @__PURE__ */ jsx("time", { dateTime: asOf, children: timeLabel ?? asOf })
    ] }),
    /* @__PURE__ */ jsxs("details", { children: [
      /* @__PURE__ */ jsx("summary", { children: "View readings" }),
      /* @__PURE__ */ jsx(Stack, { children: /* @__PURE__ */ jsx(
        DataTable,
        {
          caption: builtSeries.length > 1 ? title : series,
          locale,
          emptyLabel,
          columns: builtSeries.length > 1 ? [
            { id: "time", label: "Time" },
            ...builtSeries.map((s) => ({
              id: s.id,
              label: `${s.label} (${unit})`,
              numeric: true
            }))
          ] : [
            { id: "time", label: "Time" },
            { id: "value", label: unit, numeric: true }
          ],
          rows: primaryPoints.map((p, idx) => ({
            id: p.id,
            cells: builtSeries.length > 1 ? {
              time: p.label,
              ...Object.fromEntries(
                builtSeries.map((s) => {
                  const pt = s.points[idx];
                  return [
                    s.id,
                    pt && pt.value !== null && Number.isFinite(pt.value) ? formatNumber(pt.value, { locale, maximumFractionDigits: 20 }) : emptyLabel
                  ];
                })
              )
            } : {
              time: p.label,
              value: p.value !== null && Number.isFinite(p.value) ? formatNumber(p.value, { locale, maximumFractionDigits: 20 }) : emptyLabel
            }
          }))
        }
      ) })
    ] })
  ] });
}
function MetricValue({
  value,
  currency,
  locale,
  splitDecimals = false,
  minimumFractionDigits,
  maximumFractionDigits,
  signDisplay,
  className
}) {
  if (typeof value === "number" && currency) {
    const parts = formatCurrencyParts(value, currency, {
      locale,
      minimumFractionDigits,
      maximumFractionDigits,
      signDisplay
    });
    return /* @__PURE__ */ jsxs("span", { className: cx("yg-metric-value", className), "data-tabular": "true", children: [
      /* @__PURE__ */ jsxs("span", { children: [
        parts.sign,
        parts.currency,
        parts.integer
      ] }),
      parts.fraction && /* @__PURE__ */ jsxs("span", { className: splitDecimals ? "yg-metric-fraction" : void 0, children: [
        parts.decimal,
        parts.fraction
      ] }),
      parts.suffix && /* @__PURE__ */ jsx("span", { children: parts.suffix })
    ] });
  }
  const formatted = typeof value === "number" ? formatNumber(value, { locale, minimumFractionDigits, maximumFractionDigits, signDisplay }) : value;
  return /* @__PURE__ */ jsx("span", { className: cx("yg-metric-value", className), "data-tabular": "true", children: formatted });
}
function MetricCard({
  label,
  value,
  currency,
  locale,
  splitDecimals = true,
  delta,
  deltaStyle = "percent",
  detail,
  sparkline,
  className
}) {
  const deltaInfo = delta !== void 0 ? formatDelta(delta, { locale, style: deltaStyle, currency }) : null;
  const finiteSpark = sparkline?.filter(Number.isFinite) ?? [];
  const sparkPath = finiteSpark.length > 1 ? (() => {
    const min = Math.min(...finiteSpark);
    const max = Math.max(...finiteSpark);
    const span = max - min || 1;
    return finiteSpark.map((v, i) => {
      const x = i / (finiteSpark.length - 1) * 120;
      const y = 26 - (v - min) / span * 22;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  })() : null;
  return /* @__PURE__ */ jsxs("section", { className: cx("yg-metric-card", className), children: [
    /* @__PURE__ */ jsxs("header", { className: "yg-metric-head", children: [
      /* @__PURE__ */ jsx("span", { className: "yg-metric-label", children: label }),
      deltaInfo && /* @__PURE__ */ jsx("span", { className: "yg-metric-delta", "data-direction": deltaInfo.direction, children: deltaInfo.text })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "yg-metric-body", children: [
      /* @__PURE__ */ jsx(
        MetricValue,
        {
          value,
          currency,
          locale,
          splitDecimals
        }
      ),
      sparkPath && /* @__PURE__ */ jsx("svg", { className: "yg-metric-spark", viewBox: "0 0 120 30", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: sparkPath, fill: "none", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) })
    ] }),
    detail && /* @__PURE__ */ jsx("span", { className: "yg-help", children: detail })
  ] });
}

export {
  MINUS_SIGN,
  normalizeMinusSign,
  formatNumber,
  formatCurrencyParts,
  formatDelta,
  RecordFacts,
  Table,
  DataTable,
  Legend,
  Chart,
  MetricValue,
  MetricCard
};

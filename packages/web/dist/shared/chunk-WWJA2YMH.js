"use client";
import {
  formatCurrencyParts,
  formatDelta,
  formatNumber
} from "./chunk-ZPAPWPNG.js";
import {
  Heading,
  Icon,
  Stack,
  cssVars,
  cx
} from "./chunk-6POVAPVT.js";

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
        f.unit ? ` ${f.unit}` : ""
      ] })
    ] }, f.id)) }),
    /* @__PURE__ */ jsxs("p", { className: "yg-meta", children: [
      source,
      " \xB7 ",
      /* @__PURE__ */ jsx("time", { dateTime: asOf, children: timeLabel ?? asOf })
    ] })
  ] });
}
function TableFrame({
  caption,
  className,
  children
}) {
  return /* @__PURE__ */ jsx("section", { className: cx("yg-table-scroll", className), tabIndex: 0, "aria-label": caption, children: /* @__PURE__ */ jsxs("table", { className: "yg-table", children: [
    /* @__PURE__ */ jsx("caption", { children: caption }),
    children
  ] }) });
}
function Table(props) {
  if (props.columns && props.rows) {
    return /* @__PURE__ */ jsx(
      DataTable,
      {
        caption: props.caption,
        columns: props.columns,
        rows: props.rows,
        locale: props.locale,
        emptyLabel: props.emptyLabel,
        className: props.className
      }
    );
  }
  return /* @__PURE__ */ jsx(TableFrame, { caption: props.caption, className: props.className, children: props.children });
}
function compareSortValues(x, y, locale, descending) {
  if (x == null) return y == null ? 0 : 1;
  if (y == null) return -1;
  const comparison = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), locale, { numeric: true });
  return descending ? -comparison : comparison;
}
function columnMeta(column) {
  const isNumeric = column.numeric ?? column.kind === "numeric";
  const align = column.align ?? (isNumeric || column.kind === "actions" ? "end" : "start");
  return { isNumeric, align };
}
function headerAriaSort(column, sort) {
  if (sort?.id !== column.id || !column.sortValue) return void 0;
  return sort.descending ? "descending" : "ascending";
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
  const getSortValue = columns.find((column) => column.id === sort?.id)?.sortValue;
  const ordered = getSortValue && sort ? [...rows].sort(
    (a, b) => compareSortValues(getSortValue(a), getSortValue(b), locale, sort.descending)
  ) : rows;
  return /* @__PURE__ */ jsxs(TableFrame, { caption, className, children: [
    /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: columns.map((c) => {
      const { isNumeric, align } = columnMeta(c);
      return /* @__PURE__ */ jsx(
        "th",
        {
          scope: "col",
          "data-kind": c.kind,
          "data-align": align,
          "data-numeric": isNumeric || void 0,
          "aria-sort": headerAriaSort(c, sort),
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
                /* @__PURE__ */ jsxs("span", { className: "yg-table-sort-glyph", "aria-hidden": "true", children: [
                  /* @__PURE__ */ jsx(Icon, { name: "up", size: 14 }),
                  /* @__PURE__ */ jsx(Icon, { name: "down", size: 14 })
                ] })
              ]
            }
          ) : c.label
        },
        c.id
      );
    }) }) }),
    /* @__PURE__ */ jsx("tbody", { children: ordered.map((r) => /* @__PURE__ */ jsx("tr", { children: columns.map((c) => {
      const { isNumeric, align } = columnMeta(c);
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
function Legend({ label, seriesIndex = 1 }) {
  const safeIndex = Number.isFinite(seriesIndex) ? Math.max(1, Math.trunc(seriesIndex)) : 1;
  return /* @__PURE__ */ jsxs("span", { className: "yg-legend", "data-series": (safeIndex - 1) % 8 + 1, children: [
    /* @__PURE__ */ jsx("i", { "aria-hidden": "true" }),
    label
  ] });
}
function isFiniteReading(value) {
  return value !== null && Number.isFinite(value);
}
function buildFirstSeenPointMap(points) {
  const byId = /* @__PURE__ */ new Map();
  for (const point of points) {
    if (!byId.has(point.id)) byId.set(point.id, point);
  }
  return byId;
}
function buildCanonicalChartAxis(activeSeries) {
  if (activeSeries.length <= 1) return [...activeSeries[0]?.points ?? []];
  const ordered = [];
  const seen = /* @__PURE__ */ new Set();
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
function buildChartPlot(activeSeries, axisPoints, seriesMaps) {
  const numeric = activeSeries.flatMap(
    (s) => s.points.flatMap((p) => isFiniteReading(p.value) ? [p.value] : [])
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
  const multi = activeSeries.length > 1;
  const builtSeries = activeSeries.map((s, seriesIdx) => {
    let path = "";
    let start = true;
    const dots = [];
    const byId = seriesMaps[seriesIdx];
    const sourcePoints = multi ? axisPoints.map(
      (slot) => byId?.get(slot.id) ?? { id: slot.id, label: slot.label, value: null }
    ) : s.points;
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
    return { ...s, path, dots, colorSlot: seriesIdx % 8 + 1 };
  });
  return { numeric, lower, upper, xy, builtSeries };
}
function buildChartTableData(axisPoints, builtSeries, seriesMaps, unit, locale, emptyLabel) {
  const formatPoint = (point) => point && isFiniteReading(point.value) ? formatNumber(point.value, { locale, maximumFractionDigits: 20 }) : emptyLabel;
  const seriesColumnId = (index, id) => `series-${index}-${id}`;
  const columns = builtSeries.length > 1 ? [
    { id: "time", label: "Time" },
    ...builtSeries.map((s, index) => ({
      id: seriesColumnId(index, s.id),
      label: `${s.label} (${unit})`,
      numeric: true
    }))
  ] : [
    { id: "time", label: "Time" },
    { id: "value", label: unit, numeric: true }
  ];
  if (builtSeries.length > 1) {
    const rows2 = axisPoints.map((entry) => ({
      id: entry.id,
      cells: {
        time: entry.label,
        ...Object.fromEntries(
          builtSeries.map((s, index) => [
            seriesColumnId(index, s.id),
            formatPoint(seriesMaps[index]?.get(entry.id))
          ])
        )
      }
    }));
    return { columns, rows: rows2 };
  }
  const rows = axisPoints.map((p) => ({
    id: p.id,
    cells: {
      time: p.label,
      value: formatPoint(p)
    }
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
  emptyLabel
}) {
  const tickPosition = (index) => cssVars({
    "--yg-chart-tick-position": `${100 * xy(0, index, primaryPoints.length)[0] / 240}%`
  });
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "yg-chart-range",
      "data-dense": primaryPoints.length <= 7 || void 0,
      "aria-hidden": "true",
      children: primaryPoints.length <= 7 && hasNumeric ? primaryPoints.map((point, index) => {
        const isMissing = !isFiniteReading(point.value);
        const isInteriorTarget = index === tickIndex && tick;
        return /* @__PURE__ */ jsxs(
          "span",
          {
            className: isInteriorTarget ? "yg-chart-interior-tick yg-chart-tick" : "yg-chart-tick",
            style: isInteriorTarget ? tickPosition(index) : void 0,
            children: [
              point.label,
              isMissing && /* @__PURE__ */ jsx("small", { children: emptyLabel })
            ]
          },
          point.id
        );
      }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { children: primaryPoints[0]?.label }),
        tick && hasNumeric && /* @__PURE__ */ jsxs("span", { className: "yg-chart-interior-tick", style: tickPosition(tickIndex), children: [
          tick.label,
          missingIndex >= 0 && /* @__PURE__ */ jsx("small", { children: emptyLabel })
        ] }),
        /* @__PURE__ */ jsx("span", { children: primaryPoints.length > 1 ? primaryPoints.at(-1)?.label : void 0 })
      ] })
    }
  );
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
  const axisPoints = buildCanonicalChartAxis(activeSeries);
  const seriesMaps = activeSeries.map((s) => buildFirstSeenPointMap(s.points));
  const { numeric, lower, upper, xy, builtSeries } = buildChartPlot(
    activeSeries,
    axisPoints,
    seriesMaps
  );
  if (presentation === "sparkline") {
    const sparklineSeriesLabel = builtSeries.length > 1 ? builtSeries.map((entry) => entry.label).join(", ") : builtSeries[0]?.label ?? series;
    return /* @__PURE__ */ jsxs("figure", { className: cx("yg-chart yg-chart-sparkline", className), "aria-labelledby": id, children: [
      /* @__PURE__ */ jsxs("figcaption", { id, className: "yg-sr-only", children: [
        title,
        " \u2014 ",
        sparklineSeriesLabel,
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
  const interior = axisPoints.slice(1, -1);
  const missingIndex = interior.findIndex((point) => !isFiniteReading(point.value));
  const tickIndex = (missingIndex < 0 ? Math.floor(interior.length / 2) : missingIndex) + 1;
  const tick = axisPoints.length > 2 ? axisPoints[tickIndex] : void 0;
  const tableData = buildChartTableData(
    axisPoints,
    builtSeries,
    seriesMaps,
    unit,
    locale,
    emptyLabel
  );
  return /* @__PURE__ */ jsxs("figure", { className: cx("yg-chart", className), "aria-labelledby": id, children: [
    /* @__PURE__ */ jsxs("figcaption", { id, children: [
      /* @__PURE__ */ jsx(Heading, { level: 3, children: title }),
      /* @__PURE__ */ jsx("div", { className: "yg-chart-legends", children: builtSeries.map((s) => /* @__PURE__ */ jsx(Legend, { label: `${s.label} (${unit})`, seriesIndex: s.colorSlot }, s.id)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "yg-chart-plot", children: [
      /* @__PURE__ */ jsx("div", { className: "yg-chart-scale", "aria-hidden": "true", children: numeric.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { children: formatNumber(upper, { locale }) }),
        /* @__PURE__ */ jsx("span", { children: formatNumber(lower, { locale }) })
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
      numeric.length === 0 && /* @__PURE__ */ jsx("span", { className: "yg-chart-empty", children: emptyLabel === "No reading" ? "No readings" : emptyLabel }),
      /* @__PURE__ */ jsx(
        ChartRangeAxis,
        {
          primaryPoints: axisPoints,
          hasNumeric: numeric.length > 0,
          tick,
          tickIndex,
          missingIndex,
          xy,
          emptyLabel
        }
      )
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
          columns: tableData.columns,
          rows: tableData.rows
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
function findFiniteRange(values) {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const entry of values) {
    if (entry < min) min = entry;
    if (entry > max) max = entry;
  }
  return { min, max };
}
function buildSparklineGeometry(values) {
  if (!values || values.length === 0) return { path: null, dots: [] };
  const finiteValues = values.filter(
    (entry) => typeof entry === "number" && Number.isFinite(entry)
  );
  if (finiteValues.length === 0) return { path: null, dots: [] };
  const { min, max } = findFiniteRange(finiteValues);
  const span = max - min || 1;
  const denom = Math.max(1, values.length - 1);
  const segments = [];
  const dots = [];
  let run = [];
  const flush = () => {
    if (run.length === 1 && run[0]) {
      dots.push({ key: `dot-${run[0].index}`, x: run[0].x, y: run[0].y });
    } else if (run.length > 1) {
      segments.push(
        run.map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ")
      );
    }
    run = [];
  };
  for (let i = 0; i < values.length; i += 1) {
    const entry = values[i];
    if (typeof entry === "number" && Number.isFinite(entry)) {
      const x = values.length === 1 ? 60 : i / denom * 120;
      const y = 26 - (entry - min) / span * 22;
      run.push({ x, y, index: i });
    } else {
      flush();
    }
  }
  flush();
  return {
    path: segments.length > 0 ? segments.join(" ") : null,
    dots
  };
}
function resolveMetricValue(value, unavailable) {
  if (unavailable || value === null || value === void 0) return null;
  if (typeof value === "number" && !Number.isFinite(value)) return null;
  return value;
}
function MetricSparklineSvg({ spark }) {
  if (!spark.path && spark.dots.length === 0) return null;
  return /* @__PURE__ */ jsxs("svg", { className: "yg-metric-spark", viewBox: "0 0 120 30", "aria-hidden": "true", children: [
    spark.path && /* @__PURE__ */ jsx(
      "path",
      {
        d: spark.path,
        fill: "none",
        strokeWidth: "1.75",
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }
    ),
    spark.dots.map((pt) => /* @__PURE__ */ jsx("circle", { className: "yg-metric-spark-dot", cx: pt.x, cy: pt.y, r: "1.75" }, pt.key))
  ] });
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
  source,
  asOf,
  unavailable,
  className
}) {
  const resolvedValue = resolveMetricValue(value, unavailable);
  const isUnavailable = resolvedValue === null;
  const deltaInfo = !isUnavailable && delta !== void 0 && Number.isFinite(delta) ? formatDelta(delta, { locale, style: deltaStyle, currency }) : null;
  const spark = isUnavailable ? { path: null, dots: [] } : buildSparklineGeometry(sparkline);
  const provenanceParts = [source, asOf].filter(Boolean);
  const footerDetail = unavailable ?? detail;
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cx("yg-metric-card", className),
      "data-unavailable": isUnavailable ? "true" : void 0,
      children: [
        /* @__PURE__ */ jsxs("header", { className: "yg-metric-head", children: [
          /* @__PURE__ */ jsx("span", { className: "yg-metric-label", children: label }),
          deltaInfo && /* @__PURE__ */ jsx("span", { className: "yg-metric-delta", "data-direction": deltaInfo.direction, children: deltaInfo.text })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "yg-metric-body", children: [
          resolvedValue === null ? /* @__PURE__ */ jsx(
            "span",
            {
              className: "yg-metric-value",
              "data-unavailable": "true",
              title: unavailable ?? "Unavailable",
              children: "\u2014"
            }
          ) : /* @__PURE__ */ jsx(
            MetricValue,
            {
              value: resolvedValue,
              currency,
              locale,
              splitDecimals
            }
          ),
          /* @__PURE__ */ jsx(MetricSparklineSvg, { spark })
        ] }),
        footerDetail && /* @__PURE__ */ jsx("span", { className: "yg-help", children: footerDetail }),
        provenanceParts.length > 0 && /* @__PURE__ */ jsx("footer", { className: "yg-metric-provenance", children: provenanceParts.join(" \xB7 ") })
      ]
    }
  );
}

export {
  RecordFacts,
  Table,
  DataTable,
  Legend,
  Chart,
  MetricValue,
  MetricCard
};

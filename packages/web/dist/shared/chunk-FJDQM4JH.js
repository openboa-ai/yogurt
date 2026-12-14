"use client";
import {
  DataTable
} from "./chunk-TOEYDGCP.js";
import {
  formatNumber
} from "./chunk-ZPAPWPNG.js";
import {
  Heading,
  Stack,
  cssVars,
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/chart.tsx
import { useId } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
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

export {
  Legend,
  Chart
};

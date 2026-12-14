"use client";
import {
  formatCurrencyParts,
  formatDelta,
  formatNumber
} from "./chunk-ZPAPWPNG.js";
import {
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/metric-card.tsx
import { jsx, jsxs } from "react/jsx-runtime";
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
  MetricValue,
  MetricCard
};

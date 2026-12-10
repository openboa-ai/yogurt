"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId, useState } from "react";
import { formatCurrencyParts, formatDelta, formatNumber } from "../foundation/format.js";
import { cssVars, cx, Heading, Stack } from "../foundation/foundation.js";
export function RecordFacts({ title, facts, source, asOf, timeLabel, className, }) {
    return (_jsxs("section", { className: cx("yg-facts", className), children: [title && _jsx(Heading, { level: 3, children: title }), _jsx("dl", { children: facts.map((f) => (_jsxs("div", { children: [_jsx("dt", { children: f.label }), _jsxs("dd", { children: [f.value, f.unit ? ` ${f.unit}` : ""] })] }, f.id))) }), _jsxs("p", { className: "yg-meta", children: [source, " \u00B7 ", _jsx("time", { dateTime: asOf, children: timeLabel ?? asOf })] })] }));
}
export function Table({ caption, className, children, }) {
    return (_jsx("section", { className: cx("yg-table-scroll", className), tabIndex: 0, "aria-label": caption, children: _jsxs("table", { className: "yg-table", children: [_jsx("caption", { children: caption }), children] }) }));
}
function compareSortValues(x, y, locale, descending) {
    if (x == null)
        return y == null ? 0 : 1;
    if (y == null)
        return -1;
    const comparison = typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y), locale, { numeric: true });
    return descending ? -comparison : comparison;
}
function columnMeta(column) {
    const isNumeric = column.numeric ?? column.kind === "numeric";
    const align = column.align ?? (isNumeric || column.kind === "actions" ? "end" : "start");
    return { isNumeric, align };
}
function headerAriaSort(column, sort) {
    if (sort?.id !== column.id || !column.sortValue)
        return undefined;
    return sort.descending ? "descending" : "ascending";
}
function headerSortSymbol(columnId, sort) {
    if (sort?.id !== columnId)
        return "↕";
    return sort.descending ? "↓" : "↑";
}
export function DataTable({ caption, columns, rows, locale, emptyLabel = "No reading", className, }) {
    const [sort, setSort] = useState();
    const getSortValue = columns.find((column) => column.id === sort?.id)?.sortValue;
    const ordered = getSortValue && sort
        ? [...rows].sort((a, b) => compareSortValues(getSortValue(a), getSortValue(b), locale, sort.descending))
        : rows;
    return (_jsxs(Table, { caption: caption, className: className, children: [_jsx("thead", { children: _jsx("tr", { children: columns.map((c) => {
                        const { isNumeric, align } = columnMeta(c);
                        return (_jsx("th", { scope: "col", "data-kind": c.kind, "data-align": align, "data-numeric": isNumeric || undefined, "aria-sort": headerAriaSort(c, sort), children: c.sortValue ? (_jsxs("button", { type: "button", className: "yg-table-sort", onClick: () => setSort((last) => ({
                                    id: c.id,
                                    descending: last?.id === c.id && !last.descending,
                                })), children: [c.label, _jsx("span", { "aria-hidden": "true", children: headerSortSymbol(c.id, sort) })] })) : (c.label) }, c.id));
                    }) }) }), _jsx("tbody", { children: ordered.map((r) => (_jsx("tr", { children: columns.map((c) => {
                        const { isNumeric, align } = columnMeta(c);
                        return (_jsx("td", { "data-kind": c.kind, "data-align": align, "data-numeric": isNumeric || undefined, children: r.cells[c.id] ?? emptyLabel }, c.id));
                    }) }, r.id))) })] }));
}
export function Legend({ label, seriesIndex = 1 }) {
    return (_jsxs("span", { className: "yg-legend", "data-series": ((seriesIndex - 1) % 8) + 1, children: [_jsx("i", { "aria-hidden": "true" }), label] }));
}
function isFiniteReading(value) {
    return value !== null && Number.isFinite(value);
}
function buildChartPlot(activeSeries) {
    const numeric = activeSeries.flatMap((s) => s.points.flatMap((p) => (isFiniteReading(p.value) ? [p.value] : [])));
    const lower = numeric.reduce((minimum, value) => Math.min(minimum, value), 0);
    const upper = numeric.reduce((maximum, value) => Math.max(maximum, value), 0);
    const magnitude = Math.max(1, Math.abs(lower), Math.abs(upper));
    const scaledLower = lower / magnitude;
    const range = upper / magnitude - scaledLower || 1;
    const xy = (v, i, total) => [
        8 + (224 * i) / Math.max(1, total - 1),
        67 - (60 * (v / magnitude - scaledLower)) / range,
    ];
    const builtSeries = activeSeries.map((s, seriesIdx) => {
        let path = "";
        let start = true;
        const dots = [];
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
function buildChartTableData(primaryPoints, builtSeries, unit, locale, emptyLabel) {
    const formatPoint = (point) => point && isFiniteReading(point.value)
        ? formatNumber(point.value, { locale, maximumFractionDigits: 20 })
        : emptyLabel;
    const columns = builtSeries.length > 1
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
    const rows = primaryPoints.map((p, idx) => ({
        id: p.id,
        cells: builtSeries.length > 1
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
function ChartRangeAxis({ primaryPoints, hasNumeric, tick, tickIndex, missingIndex, xy, }) {
    const tickPosition = (index) => cssVars({
        "--yg-chart-tick-position": `${(100 * xy(0, index, primaryPoints.length)[0]) / 240}%`,
    });
    return (_jsx("div", { className: "yg-chart-range", "data-dense": primaryPoints.length <= 7 || undefined, "aria-hidden": "true", children: primaryPoints.length <= 7 && hasNumeric ? (primaryPoints.map((point, index) => {
            const isMissing = !isFiniteReading(point.value);
            const isInteriorTarget = index === tickIndex && tick;
            return (_jsxs("span", { className: isInteriorTarget ? "yg-chart-interior-tick yg-chart-tick" : "yg-chart-tick", style: isInteriorTarget ? tickPosition(index) : undefined, children: [point.label, isMissing && _jsx("small", { children: "No reading" })] }, point.id));
        })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: primaryPoints[0]?.label }), tick && hasNumeric && (_jsxs("span", { className: "yg-chart-interior-tick", style: tickPosition(tickIndex), children: [tick.label, missingIndex >= 0 && _jsx("small", { children: "No reading" })] })), _jsx("span", { children: primaryPoints.length > 1 ? primaryPoints.at(-1)?.label : undefined })] })) }));
}
export function Chart({ title, series, seriesList, unit, points, source, asOf, timeLabel, locale, emptyLabel = "No reading", presentation = "line", className, }) {
    const id = useId();
    const activeSeries = seriesList && seriesList.length > 0 ? seriesList : [{ id: "primary", label: series, points }];
    const primaryPoints = activeSeries[0]?.points ?? points;
    const { numeric, lower, upper, xy, builtSeries } = buildChartPlot(activeSeries);
    if (presentation === "sparkline") {
        return (_jsxs("figure", { className: cx("yg-chart yg-chart-sparkline", className), "aria-labelledby": id, children: [_jsxs("figcaption", { id: id, className: "yg-sr-only", children: [title, " \u2014 ", series, " (", unit, ")"] }), _jsx("svg", { viewBox: "0 0 240 76", preserveAspectRatio: "none", "aria-hidden": "true", children: builtSeries.map((s) => (_jsx("path", { className: "yg-chart-line", "data-series": s.colorSlot, d: s.path, fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" }, s.id))) })] }));
    }
    const interior = primaryPoints.slice(1, -1);
    const missingIndex = interior.findIndex((point) => !isFiniteReading(point.value));
    const tickIndex = (missingIndex < 0 ? Math.floor(interior.length / 2) : missingIndex) + 1;
    const tick = primaryPoints.length > 2 ? primaryPoints[tickIndex] : undefined;
    const tableData = buildChartTableData(primaryPoints, builtSeries, unit, locale, emptyLabel);
    return (_jsxs("figure", { className: cx("yg-chart", className), "aria-labelledby": id, children: [_jsxs("figcaption", { id: id, children: [_jsx(Heading, { level: 3, children: title }), _jsx("div", { className: "yg-chart-legends", children: builtSeries.map((s) => (_jsx(Legend, { label: `${s.label} (${unit})`, seriesIndex: s.colorSlot }, s.id))) })] }), _jsxs("div", { className: "yg-chart-plot", children: [_jsx("div", { className: "yg-chart-scale", "aria-hidden": "true", children: numeric.length > 0 && (_jsxs(_Fragment, { children: [_jsx("span", { children: formatNumber(upper) }), _jsx("span", { children: formatNumber(lower) })] })) }), _jsxs("svg", { viewBox: "0 0 240 76", preserveAspectRatio: "none", "aria-hidden": "true", children: [_jsx("g", { className: "yg-chart-grid", children: _jsx("path", { d: "M8 7H232 M8 37H232 M8 67H232", vectorEffect: "non-scaling-stroke" }) }), builtSeries.map((s) => (_jsxs("g", { "data-series": s.colorSlot, children: [_jsx("path", { className: "yg-chart-line", "data-series": s.colorSlot, d: s.path, fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" }), s.dots.map((p) => (_jsx("circle", { cx: p.x, cy: p.y, r: "0.15", className: "yg-chart-point", "data-series": s.colorSlot, vectorEffect: "non-scaling-stroke" }, p.id)))] }, s.id)))] }), numeric.length === 0 && _jsx("span", { className: "yg-chart-empty", children: "No readings" }), _jsx(ChartRangeAxis, { primaryPoints: primaryPoints, hasNumeric: numeric.length > 0, tick: tick, tickIndex: tickIndex, missingIndex: missingIndex, xy: xy })] }), _jsxs("p", { className: "yg-meta", children: [source, " \u00B7 ", _jsx("time", { dateTime: asOf, children: timeLabel ?? asOf })] }), _jsxs("details", { children: [_jsx("summary", { children: "View readings" }), _jsx(Stack, { children: _jsx(DataTable, { caption: builtSeries.length > 1 ? title : series, locale: locale, emptyLabel: emptyLabel, columns: tableData.columns, rows: tableData.rows }) })] })] }));
}
export function MetricValue({ value, currency, locale, splitDecimals = false, minimumFractionDigits, maximumFractionDigits, signDisplay, className, }) {
    if (typeof value === "number" && currency) {
        const parts = formatCurrencyParts(value, currency, {
            locale,
            minimumFractionDigits,
            maximumFractionDigits,
            signDisplay,
        });
        return (_jsxs("span", { className: cx("yg-metric-value", className), "data-tabular": "true", children: [_jsxs("span", { children: [parts.sign, parts.currency, parts.integer] }), parts.fraction && (_jsxs("span", { className: splitDecimals ? "yg-metric-fraction" : undefined, children: [parts.decimal, parts.fraction] })), parts.suffix && _jsx("span", { children: parts.suffix })] }));
    }
    const formatted = typeof value === "number"
        ? formatNumber(value, { locale, minimumFractionDigits, maximumFractionDigits, signDisplay })
        : value;
    return (_jsx("span", { className: cx("yg-metric-value", className), "data-tabular": "true", children: formatted }));
}
export function MetricCard({ label, value, currency, locale, splitDecimals = true, delta, deltaStyle = "percent", detail, sparkline, className, }) {
    const deltaInfo = delta !== undefined ? formatDelta(delta, { locale, style: deltaStyle, currency }) : null;
    const finiteSpark = sparkline?.filter(Number.isFinite) ?? [];
    const sparkPath = finiteSpark.length > 1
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
    return (_jsxs("section", { className: cx("yg-metric-card", className), children: [_jsxs("header", { className: "yg-metric-head", children: [_jsx("span", { className: "yg-metric-label", children: label }), deltaInfo && (_jsx("span", { className: "yg-metric-delta", "data-direction": deltaInfo.direction, children: deltaInfo.text }))] }), _jsxs("div", { className: "yg-metric-body", children: [_jsx(MetricValue, { value: value, currency: currency, locale: locale, splitDecimals: splitDecimals }), sparkPath && (_jsx("svg", { className: "yg-metric-spark", viewBox: "0 0 120 30", "aria-hidden": "true", children: _jsx("path", { d: sparkPath, fill: "none", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }))] }), detail && _jsx("span", { className: "yg-help", children: detail })] }));
}

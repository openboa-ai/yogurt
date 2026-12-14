"use client";
import {
  Heading,
  Icon,
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/table.tsx
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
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

export {
  RecordFacts,
  Table,
  DataTable
};

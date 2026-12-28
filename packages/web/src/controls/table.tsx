"use client";
import { type ReactNode, useState } from "react";
import { cx, Heading, Icon } from "../foundation/foundation.js";
import { ChangedInk } from "../foundation/ink-arrival.js";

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
              <ChangedInk>{f.value}</ChangedInk>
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
              const cell = r.cells[c.id] ?? emptyLabel;
              return (
                <td
                  key={c.id}
                  data-kind={c.kind}
                  data-align={align}
                  data-numeric={isNumeric || undefined}
                >
                  {isNumeric ? <ChangedInk>{cell}</ChangedInk> : cell}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </TableFrame>
  );
}

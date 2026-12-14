import { type ReactNode } from "react";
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
export declare function RecordFacts({ title, facts, source, asOf, timeLabel, className, }: Observation & {
    title?: string;
    facts: Fact[];
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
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
export type TableProps = {
    caption: string;
    className?: string;
    children: ReactNode;
    columns?: undefined;
    rows?: undefined;
    locale?: undefined;
    emptyLabel?: undefined;
} | {
    caption: string;
    columns: DataColumn[];
    rows: DataRow[];
    locale?: string;
    emptyLabel?: string;
    className?: string;
    children?: undefined;
};
export declare function Table(props: TableProps): import("react/jsx-runtime").JSX.Element;
export declare function DataTable({ caption, columns, rows, locale, emptyLabel, className, }: {
    caption: string;
    columns: DataColumn[];
    rows: DataRow[];
    locale?: string;
    emptyLabel?: string;
    className?: string;
}): import("react/jsx-runtime").JSX.Element;

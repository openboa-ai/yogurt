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
export declare function Legend({ label, seriesIndex }: {
    label: string;
    seriesIndex?: number;
}): import("react/jsx-runtime").JSX.Element;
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
export declare function Chart({ title, series, seriesList, unit, points, source, asOf, timeLabel, locale, emptyLabel, presentation, className, }: Observation & {
    title: string;
    series: string;
    seriesList?: readonly ChartSeries[];
    unit: string;
    points: Reading[];
    locale?: string;
    emptyLabel?: string;
    presentation?: "line" | "sparkline";
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function MetricValue({ value, currency, locale, splitDecimals, minimumFractionDigits, maximumFractionDigits, signDisplay, className, }: {
    value: number | string;
    currency?: string;
    locale?: string;
    splitDecimals?: boolean;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    signDisplay?: Intl.NumberFormatOptions["signDisplay"];
    className?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function MetricCard({ label, value, currency, locale, splitDecimals, delta, deltaStyle, detail, sparkline, source, asOf, unavailable, className, }: {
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
}): import("react/jsx-runtime").JSX.Element;

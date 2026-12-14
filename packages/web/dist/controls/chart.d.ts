import { type Observation } from "./table.js";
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

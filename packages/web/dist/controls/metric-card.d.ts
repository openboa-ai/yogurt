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

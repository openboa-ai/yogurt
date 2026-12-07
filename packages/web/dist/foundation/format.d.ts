export declare const MINUS_SIGN = "\u2212";
export interface FormattedCurrencyParts {
    raw: string;
    sign: string;
    currency: string;
    integer: string;
    decimal: string;
    fraction: string;
    suffix: string;
}
export declare function normalizeMinusSign(text: string): string;
export declare function formatNumber(value: number, options?: Intl.NumberFormatOptions & {
    locale?: string;
}): string;
export declare function formatCurrencyParts(value: number, currency: string, options?: {
    locale?: string;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    signDisplay?: Intl.NumberFormatOptions["signDisplay"];
}): FormattedCurrencyParts;
export declare function formatDelta(value: number, options?: {
    locale?: string;
    style?: "decimal" | "percent" | "currency";
    currency?: string;
    maximumFractionDigits?: number;
}): {
    text: string;
    direction: "up" | "down" | "flat";
};

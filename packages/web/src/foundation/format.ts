export const MINUS_SIGN = "\u2212";

export interface FormattedCurrencyParts {
  raw: string;
  sign: string;
  currency: string;
  integer: string;
  decimal: string;
  fraction: string;
  suffix: string;
}

function normalizeSignedZero(value: number): number {
  return Object.is(value, -0) || value === 0 ? 0 : value;
}

function formatPartsWithTrueMinus(formatter: Intl.NumberFormat, value: number): string {
  const parts = formatter.formatToParts(normalizeSignedZero(value));
  const hasNonZeroDigit = parts.some(
    (part) => (part.type === "integer" || part.type === "fraction") && /[1-9]/.test(part.value),
  );
  return parts
    .map((part) => {
      if (part.type === "minusSign") return hasNonZeroDigit ? MINUS_SIGN : "";
      return part.value;
    })
    .join("");
}

export function normalizeMinusSign(text: string): string {
  return text.replace(/-/g, MINUS_SIGN);
}

export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions & { locale?: string },
): string {
  if (!Number.isFinite(value)) return "—";
  const { locale, ...intlOptions } = options ?? {};
  const formatter = new Intl.NumberFormat(locale, intlOptions);
  return formatPartsWithTrueMinus(formatter, value);
}

export function formatCurrencyParts(
  value: number,
  currency: string,
  options?: {
    locale?: string;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    signDisplay?: Intl.NumberFormatOptions["signDisplay"];
  },
): FormattedCurrencyParts {
  if (!Number.isFinite(value)) {
    return { raw: "—", sign: "", currency: "", integer: "—", decimal: "", fraction: "", suffix: "" };
  }
  const formatter = new Intl.NumberFormat(options?.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: options?.minimumFractionDigits,
    maximumFractionDigits: options?.maximumFractionDigits,
    signDisplay: options?.signDisplay,
  });
  const parts = formatter.formatToParts(normalizeSignedZero(value));
  const hasNonZeroDigit = parts.some(
    (part) => (part.type === "integer" || part.type === "fraction") && /[1-9]/.test(part.value),
  );
  let sign = "";
  let currencyPart = "";
  let integer = "";
  let decimal = "";
  let fraction = "";
  let suffix = "";
  let seenNumber = false;
  let seenDecimal = false;

  for (const part of parts) {
    switch (part.type) {
      case "minusSign":
        if (hasNonZeroDigit) sign += MINUS_SIGN;
        break;
      case "plusSign":
        if (hasNonZeroDigit) sign += "+";
        break;
      case "currency":
        if (seenNumber) suffix += part.value;
        else currencyPart += part.value;
        break;
      case "integer":
      case "group":
        seenNumber = true;
        integer += part.value;
        break;
      case "decimal":
        seenDecimal = true;
        decimal = part.value;
        break;
      case "fraction":
        fraction += part.value;
        break;
      case "literal":
        if (seenDecimal || seenNumber) suffix += part.value;
        else if (currencyPart) currencyPart += part.value;
        break;
      default:
        suffix += part.value;
        break;
    }
  }

  return {
    raw: `${sign}${currencyPart}${integer}${decimal}${fraction}${suffix}`,
    sign,
    currency: currencyPart,
    integer,
    decimal,
    fraction,
    suffix,
  };
}

export function formatDelta(
  value: number,
  options?: {
    locale?: string;
    style?: "decimal" | "percent" | "currency";
    currency?: string;
    maximumFractionDigits?: number;
  },
): { text: string; direction: "up" | "down" | "flat" } {
  if (!Number.isFinite(value)) return { text: "—", direction: "flat" };
  const clean = normalizeSignedZero(value);
  const direction: "up" | "down" | "flat" =
    clean > 0 ? "up" : clean < 0 ? "down" : "flat";
  const formatter = new Intl.NumberFormat(options?.locale, {
    style: options?.style ?? "percent",
    currency: options?.currency,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
    signDisplay: clean === 0 ? "never" : "always",
  });
  return { text: formatPartsWithTrueMinus(formatter, clean), direction };
}

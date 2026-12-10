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

function buildProbeOptions(resolved: Intl.ResolvedNumberFormatOptions): Intl.NumberFormatOptions {
  const probeOptions: Intl.NumberFormatOptions = {
    style: resolved.style === "unit" ? "decimal" : resolved.style,
    useGrouping: false,
    numberingSystem: "latn",
  };
  if (probeOptions.style === "currency" && resolved.currency) {
    probeOptions.currency = resolved.currency;
  }
  const hasSignificant =
    resolved.minimumSignificantDigits !== undefined ||
    resolved.maximumSignificantDigits !== undefined;
  const digitKeys = hasSignificant
    ? (["minimumSignificantDigits", "maximumSignificantDigits"] as const)
    : (["minimumIntegerDigits", "minimumFractionDigits", "maximumFractionDigits"] as const);
  for (const key of digitKeys) {
    const val = resolved[key];
    if (val !== undefined) probeOptions[key] = val;
  }
  return probeOptions;
}

function hasRoundedNonZeroMagnitude(formatter: Intl.NumberFormat, value: number): boolean {
  const clean = normalizeSignedZero(value);
  if (clean === 0) return false;
  const probe = new Intl.NumberFormat("en-US", buildProbeOptions(formatter.resolvedOptions()));
  return probe
    .formatToParts(Math.abs(clean))
    .some(
      (part) => (part.type === "integer" || part.type === "fraction") && /[1-9]/.test(part.value),
    );
}

function formatPartsWithTrueMinus(formatter: Intl.NumberFormat, value: number): string {
  const clean = normalizeSignedZero(value);
  const parts = formatter.formatToParts(clean);
  const hasNonZeroDigit = hasRoundedNonZeroMagnitude(formatter, clean);
  return parts
    .map((part) => {
      if (part.type === "minusSign") return hasNonZeroDigit ? MINUS_SIGN : "";
      if (part.type === "plusSign") return hasNonZeroDigit ? "+" : "";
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

function collectCurrencyParts(
  parts: Intl.NumberFormatPart[],
  hasNonZeroDigit: boolean,
): FormattedCurrencyParts {
  const state = {
    sign: "",
    currency: "",
    integer: "",
    decimal: "",
    fraction: "",
    suffix: "",
    seenNumber: false,
    seenDecimal: false,
  };

  for (const part of parts) {
    applyCurrencyPart(state, part, hasNonZeroDigit);
  }

  return {
    raw: `${state.sign}${state.currency}${state.integer}${state.decimal}${state.fraction}${state.suffix}`,
    sign: state.sign,
    currency: state.currency,
    integer: state.integer,
    decimal: state.decimal,
    fraction: state.fraction,
    suffix: state.suffix,
  };
}

function applyCurrencyPart(
  state: {
    sign: string;
    currency: string;
    integer: string;
    decimal: string;
    fraction: string;
    suffix: string;
    seenNumber: boolean;
    seenDecimal: boolean;
  },
  part: Intl.NumberFormatPart,
  hasNonZeroDigit: boolean,
): void {
  switch (part.type) {
    case "minusSign":
      if (hasNonZeroDigit) state.sign += MINUS_SIGN;
      break;
    case "plusSign":
      if (hasNonZeroDigit) state.sign += "+";
      break;
    case "currency":
      if (state.seenNumber) state.suffix += part.value;
      else state.currency += part.value;
      break;
    case "integer":
    case "group":
      state.seenNumber = true;
      state.integer += part.value;
      break;
    case "decimal":
      state.seenDecimal = true;
      state.decimal = part.value;
      break;
    case "fraction":
      state.fraction += part.value;
      break;
    case "literal":
      if (state.seenDecimal || state.seenNumber) state.suffix += part.value;
      else if (state.currency) state.currency += part.value;
      break;
    default:
      state.suffix += part.value;
      break;
  }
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
    return {
      raw: "—",
      sign: "",
      currency: "",
      integer: "—",
      decimal: "",
      fraction: "",
      suffix: "",
    };
  }
  const formatter = new Intl.NumberFormat(options?.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: options?.minimumFractionDigits,
    maximumFractionDigits: options?.maximumFractionDigits,
    signDisplay: options?.signDisplay,
  });
  const clean = normalizeSignedZero(value);
  return collectCurrencyParts(
    formatter.formatToParts(clean),
    hasRoundedNonZeroMagnitude(formatter, clean),
  );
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
  const formatter = new Intl.NumberFormat(options?.locale, {
    style: options?.style ?? "percent",
    currency: options?.currency,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
    signDisplay: clean === 0 ? "never" : "always",
  });
  const hasNonZero = hasRoundedNonZeroMagnitude(formatter, clean);
  const direction: "up" | "down" | "flat" = !hasNonZero ? "flat" : clean > 0 ? "up" : "down";
  return { text: formatPartsWithTrueMinus(formatter, clean), direction };
}

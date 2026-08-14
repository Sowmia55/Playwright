export type FormatCurrencyOptions = {
  /** Returned when amount is null, undefined, empty string, or non-finite. */
  fallback?: string;
  /** When true, negative values are displayed as $0.00. */
  clampNegative?: boolean;
};

const USD_CURRENCY_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a USD currency amount for UI/API assertions. */
export function formatCurrency(
  amount?: number | string | null,
  options: FormatCurrencyOptions = {},
): string {
  const { fallback = "-", clampNegative = false } = options;
  if (amount === null || amount === undefined || amount === "") {
    return fallback;
  }
  const numericAmount = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(numericAmount)) {
    return fallback;
  }
  const normalizedAmount =
    clampNegative && numericAmount < 0 ? 0 : numericAmount;
  return USD_CURRENCY_FORMATTER.format(normalizedAmount);
}

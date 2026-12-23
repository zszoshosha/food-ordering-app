/**
 * Locale-aware currency/number formatting.
 *
 * Currency stays USD (demo data), but grouping, decimal separators and
 * symbol placement follow the active locale. Arabic uses Western digits
 * (latn numbering) so prices stay easy to scan next to Latin product names.
 */
const currencyFormatters = new Map<string, Intl.NumberFormat>();
const numberFormatters = new Map<string, Intl.NumberFormat>();

const intlLocale = (locale?: string) =>
  locale === "ar" ? "ar-EG-u-nu-latn" : "en-US";

const getCurrencyFormatter = (locale?: string) => {
  const key = intlLocale(locale);
  let formatter = currencyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(key, {
      currency: "USD",
      style: "currency",
    });
    currencyFormatters.set(key, formatter);
  }
  return formatter;
};

const getNumberFormatter = (locale?: string) => {
  const key = intlLocale(locale);
  let formatter = numberFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(key);
    numberFormatters.set(key, formatter);
  }
  return formatter;
};

/**
 * Formats a number as USD currency for the given locale.
 * @param {number} number - The number to format.
 * @param {string} [locale] - Active locale ("ar" | "en"); defaults to en-US.
 * @returns {string} The formatted currency string.
 */
export const formatCurrency = (number: number, locale?: string) => {
  return getCurrencyFormatter(locale).format(number);
};

/**
 * Formats a plain number (counts, quantities) for the given locale.
 */
export const formatNumber = (number: number, locale?: string) => {
  return getNumberFormatter(locale).format(number);
};

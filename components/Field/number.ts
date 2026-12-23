/** How Telar writes a number: 1,250.00, in Spanish of Mexico. */
const LOCALE = 'es-MX';

const inCurrency = (currency: string) => new Intl.NumberFormat(LOCALE, { style: 'currency', currency, currencyDisplay: 'narrowSymbol' });

/** The sign of a currency: `$` for MXN and for USD, whose key the field writes at its end when there is more than one. */
export const signOf = (currency: string): string => inCurrency(currency).formatToParts(0).find((part) => part.type === 'currency')!.value;

/** The decimals of a currency: 2 for MXN, 0 for JPY. */
export const decimalsOf = (currency: string): number => inCurrency(currency).resolvedOptions().maximumFractionDigits!;

/** How Telar writes a number: 1,250.00, in Spanish of Mexico. */
const LOCALE = 'es-MX';
const inCurrency = (currency) => new Intl.NumberFormat(LOCALE, { style: 'currency', currency, currencyDisplay: 'narrowSymbol' });
/** The sign of a currency: `$` for MXN and for USD, whose key the field writes at its end when there is more than one. */
export const signOf = (currency) => inCurrency(currency).formatToParts(0).find((part) => part.type === 'currency').value;
/** The decimals of a currency: 2 for MXN, 0 for JPY. */
export const decimalsOf = (currency) => inCurrency(currency).resolvedOptions().maximumFractionDigits;
/** A text without what goes around a number when it is copied: the sign or the key of its currency, `%` and the spaces. */
const bare = (text, currency) => text.replaceAll(currency, '').replaceAll(signOf(currency), '').replace(/[\s%]/g, '');
/** Whether a text, a key or a whole paste, may go in the field: only what a number is written with, and the minus sign where it can be under zero. */
export const goesIn = (text, currency, negative) => (negative ? /^-?[\d.,]*$/ : /^[\d.,]*$/).test(bare(text, currency));
/**
 * The number a text says, `null` when it says none, and `undefined` when it cannot be read. A comma that the person wrote has to be in
 * the place of the thousands: `12,50` may mean twelve and a half, and it is not read as 1250. One that the format left does not, since
 * the digits around it are being changed.
 */
export function readNumber(text, currency, commaWritten = true) {
    const signed = bare(text, currency);
    if (!signed)
        return null;
    const digits = signed.replace('-', '');
    const [whole] = digits.split('.');
    if (commaWritten && whole.includes(',') && !/^\d{1,3}(,\d{3})+$/.test(whole))
        return undefined;
    const plain = whole.replaceAll(',', '') + digits.slice(whole.length);
    if (!/^(\d+\.?\d*|\.\d+)$/.test(plain))
        return undefined;
    const number = Number(plain);
    // Past this a number loses its last digits
    return number > Number.MAX_SAFE_INTEGER ? undefined : signed === digits ? number : -number;
}
/** The decimals a number has, also when it is written with an exponent, like 1e-7. */
export function decimalsIn(value) {
    const [digits, exponent = '0'] = String(value).split('e');
    return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(exponent));
}
/** A number with its commas, and with the decimals of its currency when it is an amount. It never rounds: a number with more decimals shows them. */
export function writeNumber(value, decimals, filled) {
    const own = Math.min(20, decimalsIn(value));
    return new Intl.NumberFormat(LOCALE, { minimumFractionDigits: filled ? decimals : 0, maximumFractionDigits: Math.max(own, filled ? decimals : 0) }).format(value);
}

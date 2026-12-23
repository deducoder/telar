/** How Telar writes a number: 1,250.00, in Spanish of Mexico. */
const LOCALE = 'es-MX';

const inCurrency = (currency: string) => new Intl.NumberFormat(LOCALE, { style: 'currency', currency, currencyDisplay: 'narrowSymbol' });

/** The sign of a currency: `$` for MXN and for USD, whose key the field writes at its end when there is more than one. */
export const signOf = (currency: string): string => inCurrency(currency).formatToParts(0).find((part) => part.type === 'currency')!.value;

/** The decimals of a currency: 2 for MXN, 0 for JPY. */
export const decimalsOf = (currency: string): number => inCurrency(currency).resolvedOptions().maximumFractionDigits!;

/** A text without what goes around a number when it is copied: the sign or the key of its currency, `%` and the spaces. */
const bare = (text: string, currency: string): string => text.replaceAll(currency, '').replaceAll(signOf(currency), '').replace(/[\s%]/g, '');

/** Whether a text, a key or a whole paste, may go in the field: only what a number is written with, and the minus sign where it can be under zero. */
export const goesIn = (text: string, currency: string, negative: boolean): boolean => (negative ? /^-?[\d.,]*$/ : /^[\d.,]*$/).test(bare(text, currency));

/** A comma that did not come from the format, in the text that `follow` keeps. */
const WRITTEN = ';';

/**
 * The new text of a field, with each comma that came into it told apart from the ones that the format left: what is the same at both
 * ends of the text before stays as it was, and what is between them is new. It only looks at the texts, so an undo or what the browser
 * fills is read as what it is, whatever keys were heard.
 */
export function follow(before: string, text: string): string {
	const was = before.replaceAll(WRITTEN, ',');
	const most = Math.min(was.length, text.length);
	let start = 0;
	while (start < most && was[start] === text[start]) start++;
	let end = 0;
	while (end < most - start && was[was.length - 1 - end] === text[text.length - 1 - end]) end++;
	return before.slice(0, start) + text.slice(start, text.length - end).replaceAll(',', WRITTEN) + before.slice(before.length - end);
}

/** What a text says: its number, `null` when it says none or it cannot be read whole, and how many decimals were written, which a number may not keep. */
export interface Read {
	value: number | null;
	decimals: number;
}

const NONE: Read = { value: null, decimals: 0 };

/**
 * The number a text of `follow` says. With a comma that was written,
 * they have to be in the place of the thousands: `12,50` may mean twelve and a half, and it is not read as 1250. With only the ones that
 * the format left they do not, since the digits around them are being changed.
 */
export function readNumber(followed: string, currency: string): Read {
	const signed = bare(followed.replaceAll(WRITTEN, ','), currency);
	if (!signed) return NONE;
	const digits = signed.replace('-', '');
	const [whole] = digits.split('.');
	if (followed.includes(WRITTEN) && whole.includes(',') && !/^\d{1,3}(,\d{3})+$/.test(whole)) return NONE;
	const plain = whole.replaceAll(',', '') + digits.slice(whole.length);
	if (!/^(\d+\.?\d*|\.\d+)$/.test(plain)) return NONE;
	// Without the zeros that say nothing, to see whether the number keeps every digit that was written
	const [units, part = ''] = plain.split('.');
	const cents = part.replace(/0+$/, '');
	const written = (units.replace(/^0+/, '') || '0') + (cents && `.${cents}`);
	const number = Number(plain);
	const kept = number <= Number.MAX_SAFE_INTEGER && number.toFixed(Math.min(100, decimalsIn(number))) === written;
	return { value: !kept ? null : signed === digits ? number : -number, decimals: cents.length };
}

/** How many characters of a number the person wrote: the commas and the zeros at the end that its format brings do not count. */
export function lengthOf(text: string, currency: string): number {
	const plain = bare(text, currency).replaceAll(',', '');
	return (plain.includes('.') ? plain.replace(/\.?0*$/, '') : plain).length;
}

/** Why a field of a number cannot take what was written. */
export type Why = 'format' | 'decimals' | 'min' | 'max';

/** The decimals a number has, also when it is written with an exponent, like 1e-7. */
export function decimalsIn(value: number): number {
	const [digits, exponent = '0'] = String(value).split('e');
	return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(exponent));
}

/** A number with its commas, and with the decimals of its currency when it is an amount. It never rounds: a number with more decimals shows them. */
export function writeNumber(value: number, decimals: number, filled: boolean): string {
	const own = Math.min(20, decimalsIn(value));
	return new Intl.NumberFormat(LOCALE, { minimumFractionDigits: filled ? decimals : 0, maximumFractionDigits: Math.max(own, filled ? decimals : 0) }).format(value);
}

/** How Telar writes a number: 1,250.00, in Spanish of Mexico. */
const LOCALE = 'es-MX';

const inCurrency = (currency: string) => new Intl.NumberFormat(LOCALE, { style: 'currency', currency, currencyDisplay: 'narrowSymbol' });

/** The sign of a currency: `$` for MXN and for USD, whose key the field writes at its end when there is more than one. */
export const signOf = (currency: string): string => inCurrency(currency).formatToParts(0).find((part) => part.type === 'currency')!.value;

/** The decimals of a currency: 2 for MXN, 0 for JPY. */
export const decimalsOf = (currency: string): number => inCurrency(currency).resolvedOptions().maximumFractionDigits!;

/** A text without what goes around a number when it is copied: the sign or the key of its currency, `%` and the spaces at its ends. A space between its digits stays. */
const bare = (text: string, currency: string): string => text.replaceAll(currency, ' ').replaceAll(signOf(currency), ' ').replaceAll('%', ' ').trim().replace(/^-\s+/, '-');

/** Whether a text, a key or a whole paste, may go in the field: only what a number is written with, and the minus sign where it can be under zero. */
export const goesIn = (text: string, currency: string, negative: boolean): boolean => (negative ? /^-?[\d.,\s]*$/ : /^[\d.,\s]*$/).test(bare(text, currency));

/** A comma that did not come from the format, in the text that `follow` keeps. */
const WRITTEN = ';';

/** What came into a text, and where the cursor was left, right after it. A deletion brings nothing in. */
export interface Change {
	inserted: string;
	end: number;
}

/**
 * The new text of a field, with each comma that was written told apart from the ones that the format left: only a comma of the text
 * before that is out of what changed can be of the format. Without a change that explains the new text, as with an undo or with what
 * the browser fills, the whole text is new.
 */
export function follow(before: string, text: string, change: Change | undefined): string {
	const mark = (part: string) => part.replaceAll(',', WRITTEN);
	if (!change) return mark(text);
	const was = before.replaceAll(WRITTEN, ',');
	const start = change.end - change.inserted.length;
	const rest = was.length - (text.length - change.end);
	const explained = start >= 0 && rest >= start && was.slice(0, start) + change.inserted + was.slice(rest) === text;
	return explained ? before.slice(0, start) + mark(change.inserted) + before.slice(rest) : mark(text);
}

/** What a text says: its number, `null` when it says none or it cannot be read whole, and how many decimals were written, which a number may not keep. */
export interface Read {
	value: number | null;
	decimals: number;
}

const NONE: Read = { value: null, decimals: 0 };

/**
 * The number a text of `follow` says. With a comma that was written,
 * they have to be in the place of the thousands, and the first group does not start with zero: `12,50` may mean twelve and a half, and it is not read as 1250. With only the ones that
 * the format left they do not, since the digits around them are being changed.
 */
export function readNumber(followed: string, currency: string): Read {
	const copied = bare(followed.replaceAll(WRITTEN, ','), currency);
	// A space between digits is written in the place of a comma, as in 1 250
	const signed = copied.replace(/\s/g, ',');
	const written = followed.includes(WRITTEN) || signed !== copied;
	if (!signed) return NONE;
	const digits = signed.replace('-', '');
	const [whole] = digits.split('.');
	if (written && whole.includes(',') && !/^[1-9]\d{0,2}(,\d{3})+$/.test(whole)) return NONE;
	const plain = whole.replaceAll(',', '') + digits.slice(whole.length);
	if (!/^(\d+\.?\d*|\.\d+)$/.test(plain)) return NONE;
	// Without the zeros that say nothing, to see whether the number keeps every digit that was written
	const [units, part = ''] = plain.split('.');
	const cents = part.replace(/0+$/, '');
	const digitsWritten = (units.replace(/^0+/, '') || '0') + (cents && `.${cents}`);
	const number = Number(plain);
	const kept = number <= Number.MAX_SAFE_INTEGER && number.toFixed(Math.min(100, decimalsIn(number))) === digitsWritten;
	return { value: !kept ? null : signed === digits ? number : -number, decimals: cents.length };
}

/** How many characters of a number the person wrote: the commas and the zeros at the end that its format brings do not count. */
export function lengthOf(text: string, currency: string): number {
	const plain = bare(text, currency).replace(/[\s,]/g, '');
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

/** How a number is said whole, where nobody writes it: with the sign of its currency or its `%`, and the decimals `Field` gives it. */
export function sayNumber(value: number, type: 'number' | 'money' | 'percent', currency: string, decimals: number | undefined): string {
	const money = type === 'money';
	const text = writeNumber(Math.abs(value), decimals ?? (money ? decimalsOf(currency) : 0), money);
	return `${value < 0 ? '-' : ''}${money ? signOf(currency) : ''}${text}${type === 'percent' ? '\u00a0%' : ''}`;
}

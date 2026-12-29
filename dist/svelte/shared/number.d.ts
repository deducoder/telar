/** The sign of a currency: `$` for MXN and for USD, whose key the field writes at its end when there is more than one. */
export declare const signOf: (currency: string) => string;
/** The decimals of a currency: 2 for MXN, 0 for JPY. */
export declare const decimalsOf: (currency: string) => number;
/** Whether a text, a key or a whole paste, may go in the field: only what a number is written with, and the minus sign where it can be under zero. */
export declare const goesIn: (text: string, currency: string, negative: boolean) => boolean;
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
export declare function follow(before: string, text: string, change: Change | undefined): string;
/** What a text says: its number, `null` when it says none or it cannot be read whole, and how many decimals were written, which a number may not keep. */
export interface Read {
    value: number | null;
    decimals: number;
}
/**
 * The number a text of `follow` says. With a comma that was written,
 * they have to be in the place of the thousands, and the first group does not start with zero: `12,50` may mean twelve and a half, and it is not read as 1250. With only the ones that
 * the format left they do not, since the digits around them are being changed.
 */
export declare function readNumber(followed: string, currency: string): Read;
/** How many characters of a number the person wrote: the commas and the zeros at the end that its format brings do not count. */
export declare function lengthOf(text: string, currency: string): number;
/** Why a field of a number cannot take what was written. */
export type Why = 'format' | 'decimals' | 'min' | 'max';
/** The decimals a number has, also when it is written with an exponent, like 1e-7. */
export declare function decimalsIn(value: number): number;
/** A number with its commas, and with the decimals of its currency when it is an amount. It never rounds: a number with more decimals shows them. */
export declare function writeNumber(value: number, decimals: number, filled: boolean): string;
/** How a number is said whole, where nobody writes it: with the sign of its currency or its `%`, and the decimals `Field` gives it. */
export declare function sayNumber(value: number, type: 'number' | 'money' | 'percent', currency: string, decimals: number | undefined): string;

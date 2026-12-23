/** The sign of a currency: `$` for MXN and for USD, whose key the field writes at its end when there is more than one. */
export declare const signOf: (currency: string) => string;
/** The decimals of a currency: 2 for MXN, 0 for JPY. */
export declare const decimalsOf: (currency: string) => number;
/** Whether a text, a key or a whole paste, may go in the field: only what a number is written with, and the minus sign where it can be under zero. */
export declare const goesIn: (text: string, currency: string, negative: boolean) => boolean;
/**
 * The number a text says, `null` when it says none, and `undefined` when it cannot be read. A comma that the person wrote has to be in
 * the place of the thousands: `12,50` may mean twelve and a half, and it is not read as 1250. One that the format left does not, since
 * the digits around it are being changed.
 */
export declare function readNumber(text: string, currency: string, commaWritten?: boolean): number | null | undefined;
/** Why a field of a number cannot take what was written. */
export type Why = 'format' | 'decimals' | 'min' | 'max';
/** The decimals a number has, also when it is written with an exponent, like 1e-7. */
export declare function decimalsIn(value: number): number;
/** A number with its commas, and with the decimals of its currency when it is an amount. It never rounds: a number with more decimals shows them. */
export declare function writeNumber(value: number, decimals: number, filled: boolean): string;

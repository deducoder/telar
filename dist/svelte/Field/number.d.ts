/** The sign of a currency: `$` for MXN and for USD, whose key the field writes at its end when there is more than one. */
export declare const signOf: (currency: string) => string;
/** The decimals of a currency: 2 for MXN, 0 for JPY. */
export declare const decimalsOf: (currency: string) => number;

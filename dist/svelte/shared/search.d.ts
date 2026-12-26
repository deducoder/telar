/** The text as it is compared: no accents, no case, no spaces around or repeated. */
export declare const fold: (text: string) => string;
/** A name in three parts: what is before the text, the part that matches it, as the name writes it, and what is after. */
export declare function mark(name: string, text: string): [string, string, string];

/** A name in two parts, so what does not fit is cut in the middle. A letter is never cut from its accent, nor an emoji in two. */
export declare function cut(name: string): [start: string, end: string];
/** What a file weighs: `830 KB`, `1.2 MB`. */
export declare function weight(bytes: number): string;
/** The type that the end of a name says, `PDF`; nothing for a name without one. */
export declare const ending: (name: string) => string;

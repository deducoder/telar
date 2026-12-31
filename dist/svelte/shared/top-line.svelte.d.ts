/** `line` is the one at the top of `box`, until what it returns is called. */
export declare function ownLine(box: Element, line: HTMLElement): () => void;
/** The line at the top of `box`, if it has one. */
export declare const lineOf: (box: Element) => HTMLElement | undefined;
/** Takes the place of that line, until what it returns is called. */
export declare function takeLine(box: Element): () => void;
/** Whether something has its place now. */
export declare const lineTaken: (box: Element) => boolean;
/** Pushes that line out as something arrives to its place, from 0, at rest, to 1, out of it: it goes with the finger. `who` is what arrives, as there may be several in the page. */
export declare function pushLine(box: Element, who: object, by: number): void;
/** How far it has been pushed. */
export declare const linePushed: (box: Element) => number;

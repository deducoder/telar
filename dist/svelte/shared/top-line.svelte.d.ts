/** `line` is the one at the top of `box`, until what it returns is called. */
export declare function ownLine(box: Element, line: HTMLElement): () => void;
/** The line at the top of `box`, if it has one. */
export declare const lineOf: (box: Element) => HTMLElement | undefined;
/** Takes the place of that line, until what it returns is called. */
export declare function takeLine(box: Element): () => void;
/** Whether something has its place now. */
export declare const lineTaken: (box: Element) => boolean;

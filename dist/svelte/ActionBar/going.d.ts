/**
 * Tells which way a page, or a box, goes as it is scrolled: down or not. Its bounce past the ends in an iPhone is no way, and neither is a
 * page that stands still under a `Dialog`.
 */
export declare function hearWay(scrolls: HTMLElement | undefined, tell: (down: boolean) => void): () => void;

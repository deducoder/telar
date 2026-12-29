/**
 * Leaves room for the bar at the end of `content`, over the one it has, so its last row stops above the bar, and takes it back with what it
 * returns. What the keyboard reaches in it stops above the bar too.
 */
export declare function makeRoom(content: HTMLElement): () => void;
/** The content of the page the bar is in: the one that has the colors of Telar, which the room under it keeps. */
export declare function pageOf(bar: HTMLElement): HTMLElement;

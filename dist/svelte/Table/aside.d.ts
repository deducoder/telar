/**
 * Moves the content of the rows aside. The rows take their new form at once, and each part arrives from where it was: only its place is
 * drawn differently, so the browser does not lay out the list again in each frame.
 */
export declare function asideOf(root: HTMLElement): () => () => void;

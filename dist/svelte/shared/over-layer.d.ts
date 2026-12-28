interface Over {
    /** What opened it, inside the layer. */
    piece: Element;
    close: () => void;
    /** Whether a press out of it closes it. A tooltip is not closed by one. */
    pressed: boolean;
    /** The list that a `select` draws: the browser opens and closes it, and says neither. */
    own?: boolean;
}
/** Says that something opened. What it returns says that it closed. */
export declare function opens(over: Over): () => void;
/** Says that a `select` draws its list in the page: it counts while it is open. What it returns says that it no longer does. */
export declare const opensOwn: (piece: Element) => (() => void);
/** Says that a piece closed with this Escape. */
export declare const escapes: (event: Event, piece: Element) => void;
/** Whether a press on the veil of a layer closes something open in it. */
export declare const pressCloses: (layer: Element) => boolean;
/** Closes with Escape what is on top in a layer, and says whether there was something, also when it closed on its own. The browser needs its key to close the list of a `select`. */
export declare function escapeCloses(layer: Element, event: Event): boolean;
export {};

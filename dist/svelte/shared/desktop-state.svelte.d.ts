/** What the pieces of a desktop screen tell each other: how many side panels are open, so the navigation steps aside. */
export declare const desk: {
    panels: number;
};
/** A panel opens (1) or closes (-1). */
export declare function count(by: 1 | -1): void;

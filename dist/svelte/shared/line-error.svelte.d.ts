/**
 * What is wrong with a row, for its `t-line-error`: it shows at once or, while somebody is pressing, on the release, since a row that
 * grows moves the ones under it. Its text stays until its line has closed. Called while the component is created.
 */
export declare function lineError(given: () => string | undefined): {
    /** The error of now. */
    readonly shown: string | undefined;
    /** What its line says: the error of now, or the one that is leaving. */
    readonly says: string | undefined;
    /** Follows its line (`t-line-error`). */
    attach(node: HTMLElement): () => void;
};

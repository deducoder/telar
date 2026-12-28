export type Wait = ReturnType<typeof createWait>;
/**
 * The wait of a button. It shows only when it passes 300 ms, so a shorter one never appears; when it ends, what the button says goes out
 * before its label comes back. `attach` goes on what holds the two.
 */
export declare function createWait(busy: () => boolean | undefined): {
    readonly began: boolean;
    readonly shown: boolean;
    readonly drawn: boolean;
    attach(element: Element): void;
    /** Draws in an element what the button says, and follows it. It is a copy: what the product put in the button is there once, with its `id`. */
    copy(element: Element): () => void;
};

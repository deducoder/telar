export type Wait = ReturnType<typeof createWait>;
/**
 * The wait of a button. It shows only when it passes 300 ms, so a shorter one never appears; when it ends, what the button says goes out
 * before its label comes back. `attach` goes on what holds the two, and `follow` on the button, which a group of fields can turn off too.
 */
export declare function createWait(busy: () => boolean | undefined): {
    /** It waits now, also in the time in which it does not show it yet. */
    readonly waiting: boolean;
    readonly began: boolean;
    readonly shown: boolean;
    readonly drawn: boolean;
    attach(element: Element): void;
    /** Off wins over waiting, also when what is off is a group around the button. What is in the legend of a group stays on. */
    follow(button: Element): () => void;
    /** Draws in an element what the button says, and follows it. It is a copy: what the product put in the button is there once, with its `id`. */
    copy(element: Element): () => void;
};

/** Any field of the browser that a person leaves, or the button that stands for one. */
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement;
/**
 * Waits for nobody to be pressing: what comes in or goes away moves what is below it, and a button that moves while it is pressed
 * loses its click. `hold` runs when a press starts, and `free` once it is over, before what waited.
 */
export declare function onFree({ hold, free }?: {
    hold?: () => void;
    free?: () => void;
}): {
    /** Runs it now or, while somebody is pressing, on the release. Only the last one waits. */
    run(tell: () => void): void;
    /** What was waiting is no longer so. */
    forget: () => void;
    stop(): void;
};
/** Says that a field was left once nobody is pressing. It is not said when the person comes back to the field meanwhile. */
export declare function onLeft(field: Control, tell: () => void): {
    /** The field lost the focus. */
    left: () => void;
    /** What was going to be said is no longer so, as when the product empties the field. */
    forget: () => void;
    stop(): void;
};
export {};

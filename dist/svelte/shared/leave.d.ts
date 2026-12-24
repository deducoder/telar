/** Any field of the browser that a person leaves, or the button that stands for one. */
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement;
/**
 * Says that a field was left once nobody is pressing: what is said under a field moves what is below it, and a button that moves while
 * it is pressed loses its click. It is not said when the person comes back to the field meanwhile.
 */
export declare function onLeft(field: Control, tell: () => void): {
    /** The field lost the focus. */
    left(): void;
    /** What was going to be said is no longer so, as when the product empties the field. */
    forget: () => void;
    stop(): void;
};
export {};

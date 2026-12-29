/**
 * Remembers where the focus was before it entered `bar`, for when the bar goes with the focus in it. `back` gives that place or, when the
 * action took it out of the page, what is nearest to it in the order of the keyboard, first after it and then before.
 */
export declare function homeOf(bar: HTMLElement): {
    back: () => HTMLElement | undefined;
    stop: () => void;
};

/**
 * Remembers where the focus was before it entered `bar`, for when the bar goes with the focus in it. `back` gives that place or, when the
 * action took it out of the page, what is nearest to it in the order of the keyboard, first after it and then before.
 * `within` says whether the focus is in the bar, or was until the browser took it off an action that went off or away.
 */
export declare function homeOf(bar: HTMLElement): {
    back: () => HTMLElement | undefined;
    within: () => boolean;
    stop: () => void;
};

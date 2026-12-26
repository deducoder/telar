/**
 * Whether a content that scrolls has to be a stop itself: with nothing in it to reach, the keyboard could not read the rest of it. Who is
 * reading it keeps the focus: it stops being one when the focus leaves. `attach` goes on the content.
 */
export declare function reach(): {
    readonly scrolls: boolean;
    attach: (body: HTMLElement) => (() => void) | undefined;
};

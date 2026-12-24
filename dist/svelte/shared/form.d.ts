/** Any field of the browser that belongs to a form, or the button that stands for one. */
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement;
/** Tells a field that its form is being sent, before the product hears it, and that it was reset. The form is looked for at that moment, since the one of its `form` attribute can be drawn after the field. It gives how to stop. */
export declare function onForm(field: Control | undefined, { sent, reset }: {
    sent: () => void;
    reset: () => void;
}): (() => void) | undefined;
/** Knows, while the browser checks a form, whether the person is trying to send it: with a click on a button that sends it or with Enter in one of its fields. The `invalid` event does not say who asked. It tells of the try before the browser checks. */
export declare function onTry(field: Control, tell: () => void): {
    now: () => boolean;
    stop(): void;
};
/** Whether the focus is where a person writes or chooses, in the page of a field. */
export declare function isWriting(field: Control): boolean;
/** Whether a field is the first one that keeps its form from being sent. */
export declare function firstWrong(field: Control): boolean;
/** The first field of a form that the product marked with an error, as it does when the server rejects a save: what a person reaches, not the field of the browser that a day or a time keeps under it. */
export declare function rejectedField(form: Element | null | undefined): HTMLElement | null;
export {};

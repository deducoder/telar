/** Tells a field that its form is being sent, before the product hears it, and that it was reset. The form is looked for at that moment, since the one of its `form` attribute can be drawn after the field. It gives how to stop. */
export function onForm(field, { sent, reset }) {
    if (!field)
        return undefined;
    const root = field.getRootNode();
    const hear = (event) => {
        if (event.target !== field.form)
            return;
        if (event.type === 'submit')
            sent();
        // The product can still stop it, and then everything stays
        else
            setTimeout(() => event.defaultPrevented || reset());
    };
    root.addEventListener('submit', hear, true);
    root.addEventListener('reset', hear, true);
    return () => {
        root.removeEventListener('submit', hear, true);
        root.removeEventListener('reset', hear, true);
    };
}
/** Knows, while the browser checks a form, whether the person is trying to send it: with a click on a button that sends it or with Enter in one of its fields. The `invalid` event does not say who asked. It tells of the try before the browser checks. */
export function onTry(field, tell) {
    const root = field.getRootNode();
    let trying = false;
    let over;
    const sends = (event) => {
        const at = event.target;
        if (event.type !== 'click')
            return event.key === 'Enter' && !event.isComposing && at instanceof HTMLInputElement && at.form === field.form;
        const button = at.closest('button, input');
        return !!button && button.form === field.form && (button.type === 'submit' || button.type === 'image');
    };
    const hear = (event) => {
        if (!field.form || !sends(event))
            return;
        trying = true;
        clearTimeout(over);
        over = setTimeout(() => (trying = false));
        tell();
    };
    // A browser sends the form after the `keypress` of Enter, which can come in another turn than its `keydown`
    const heard = ['click', 'keydown', 'keypress'];
    for (const type of heard)
        root.addEventListener(type, hear, true);
    return {
        now: () => trying,
        stop() {
            clearTimeout(over);
            for (const type of heard)
                root.removeEventListener(type, hear, true);
        }
    };
}
const PRESSED = ['button', 'submit', 'reset', 'image'];
/** Whether the focus is where a person writes or chooses, in the page of a field. */
export function isWriting(field) {
    const at = field.getRootNode().activeElement;
    return at instanceof HTMLInputElement ? !PRESSED.includes(at.type) : at instanceof HTMLTextAreaElement || at instanceof HTMLSelectElement || (at instanceof HTMLElement && at.isContentEditable);
}
/** Whether a field is the first one that keeps its form from being sent. */
export function firstWrong(field) {
    return [...(field.form?.elements ?? [field])].find((one) => one.willValidate && !one.validity.valid) === field;
}
/** The first field of a form that the product marked with an error, as it does when the server rejects a save: what a person reaches, not the field of the browser that a day or a time keeps under it. */
export function rejectedField(form) {
    return form?.querySelector('[aria-invalid="true"]:not([inert]),.t-input.is-error') ?? null;
}

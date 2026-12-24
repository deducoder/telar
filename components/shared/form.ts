/** Any field of the browser that belongs to a form, or the button that stands for one. */
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement;

/** Tells a field that its form is being sent, before the product hears it, and that it was reset. The form is looked for at that moment, since the one of its `form` attribute can be drawn after the field. It gives how to stop. */
export function onForm(field: Control | undefined, { sent, reset }: { sent: () => void; reset: () => void }): (() => void) | undefined {
	if (!field) return undefined;
	const root = field.getRootNode();
	const hear = (event: Event) => {
		if (event.target !== field.form) return;
		if (event.type === 'submit') sent();
		// The product can still stop it, and then everything stays
		else setTimeout(() => event.defaultPrevented || reset());
	};
	root.addEventListener('submit', hear, true);
	root.addEventListener('reset', hear, true);
	return () => {
		root.removeEventListener('submit', hear, true);
		root.removeEventListener('reset', hear, true);
	};
}

/** Knows, while the browser checks a form, whether the person is trying to send it: with a click on a button that sends it or with Enter in one of its fields. The `invalid` event does not say who asked. It tells of the try before the browser checks. */
export function onTry(field: Control, tell: () => void) {
	const root = field.getRootNode();
	let trying = false;
	let over: ReturnType<typeof setTimeout> | undefined;
	const sends = (event: Event) => {
		const at = event.target as Element;
		if (event.type !== 'click') return (event as KeyboardEvent).key === 'Enter' && !(event as KeyboardEvent).isComposing && at instanceof HTMLInputElement && at.form === field.form;
		const button = at.closest<HTMLButtonElement | HTMLInputElement>('button, input');
		return !!button && button.form === field.form && (button.type === 'submit' || button.type === 'image');
	};
	const hear = (event: Event) => {
		if (!field.form || !sends(event)) return;
		trying = true;
		clearTimeout(over);
		over = setTimeout(() => (trying = false));
		tell();
	};
	// A browser sends the form after the `keypress` of Enter, which can come in another turn than its `keydown`
	const heard = ['click', 'keydown', 'keypress'];
	for (const type of heard) root.addEventListener(type, hear, true);
	return {
		now: () => trying,
		stop() {
			clearTimeout(over);
			for (const type of heard) root.removeEventListener(type, hear, true);
		}
	};
}

const PRESSED = ['button', 'submit', 'reset', 'image'];

/** Whether the focus is where a person writes or chooses, in the page of a field. */
export function isWriting(field: Control): boolean {
	const at = (field.getRootNode() as Document | ShadowRoot).activeElement;
	return at instanceof HTMLInputElement ? !PRESSED.includes(at.type) : at instanceof HTMLTextAreaElement || at instanceof HTMLSelectElement || (at instanceof HTMLElement && at.isContentEditable);
}

/** Whether a field is the first one that keeps its form from being sent. */
export function firstWrong(field: Control): boolean {
	return [...(field.form?.elements ?? [field])].find((one) => (one as HTMLInputElement).willValidate && !(one as HTMLInputElement).validity.valid) === field;
}

/** The first field of a form that the product marked with an error, as it does when the server rejects a save: what a person reaches, not the field of the browser that a day or a time keeps under it. */
export function rejectedField(form: Element | null | undefined): HTMLElement | null {
	return form?.querySelector<HTMLElement>('[aria-invalid="true"]:not([inert]),.t-input.is-error') ?? null;
}

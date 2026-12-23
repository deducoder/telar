/** Any field of the browser that belongs to a form. */
type Control = HTMLInputElement | HTMLTextAreaElement;

/** Tells a field that its form is being sent, before the product hears it, and that it was reset. The form is looked for at that moment, since the one of its `form` attribute can be drawn after the field. It gives how to stop. */
export function onForm(field: Control | undefined, { sent, reset }: { sent: () => void; reset: () => void }): (() => void) | undefined {
	if (!field) return undefined;
	const root = field.getRootNode();
	const hear = (event: Event) => {
		if (event.target !== field.form) return;
		if (event.type === 'submit') sent();
		else reset();
	};
	root.addEventListener('submit', hear, true);
	root.addEventListener('reset', hear, true);
	return () => {
		root.removeEventListener('submit', hear, true);
		root.removeEventListener('reset', hear, true);
	};
}

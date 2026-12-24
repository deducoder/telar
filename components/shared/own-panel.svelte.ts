import { tick } from 'svelte';

/** A phone, held either way: it is touched and one of its sides is short. A small tablet is not, nor a narrow window with a mouse. */
const PHONE = '(pointer: coarse) and (max-width: 599px), (pointer: coarse) and (max-height: 599px)';

interface Fields {
	/** The field of the browser, which its form sends and a phone opens. */
	readonly input: HTMLInputElement | undefined;
	/** What takes its place where the panel is the one of Telar. */
	readonly control: HTMLElement | undefined;
}

/** Whether a picker opens the panel of Telar and not the one of the device. It is known in the page: the server draws the field of the browser. */
export function ownPanel(fields: Fields): { readonly own: boolean } {
	let own = $state(false);
	$effect(() => {
		const phone = window.matchMedia?.(PHONE);
		const read = () => (own = !phone?.matches);
		read();
		phone?.addEventListener('change', read);
		return () => phone?.removeEventListener('change', read);
	});
	// The field of the browser can no longer have the focus, which a dialog may have given it before: it goes on in what takes its place
	$effect.pre(() => {
		if (own && fields.input && document.activeElement === fields.input) void tick().then(() => fields.control?.focus({ preventScroll: true }));
	});
	return {
		get own() {
			return own;
		}
	};
}

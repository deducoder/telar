const CONTROLS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]';

/** What a person can reach with the keyboard inside a layer, in its order: the controls and the elements that ask for a tab stop, but not what is taken from Tab, inert or hidden from a screen reader. */
export function focusable(layer: Element): HTMLElement[] {
	return Array.from(layer.querySelectorAll<HTMLElement>(CONTROLS)).filter((one) => {
		if (one.getAttribute('tabindex') === '-1') return false;
		const off = one.closest('[inert], [aria-hidden="true"]');
		return !off || off === layer || !layer.contains(off);
	});
}

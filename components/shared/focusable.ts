const CONTROLS = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]';

/**
 * What a person can reach with the keyboard inside a layer, in its order: the controls and the elements that ask for a tab stop, but not what
 * is taken from Tab, off, not drawn, inert or hidden from a screen reader.
 */
export function focusable(layer: Element): HTMLElement[] {
	return Array.from(layer.querySelectorAll<HTMLElement>(CONTROLS)).filter((one) => {
		if (one.getAttribute('tabindex') === '-1' || one.matches(':disabled')) return false;
		// The button a `select` draws itself with never takes the focus
		if (one.parentElement?.closest('select')) return false;
		// Asked only where there are boxes to ask for
		if (one.checkVisibility?.({ visibilityProperty: true }) === false) return false;
		const off = one.closest('[inert], [aria-hidden="true"]');
		return !off || off === layer || !layer.contains(off);
	});
}

const heirs = new WeakMap<Element, () => HTMLElement | null | undefined>();

/** Says who takes the place of a control that leaves the page: a layer that it opened gives the focus back to that one. It is asked then, not now. */
export const leaveTo = (gone: Element, next: () => HTMLElement | null | undefined): void => void heirs.set(gone, next);

/** The control itself while it is there, or who took its place. */
export function heirOf(one: HTMLElement | null): HTMLElement | null {
	if (!one || (one.isConnected && !one.closest('[inert]'))) return one;
	return heirs.get(one)?.() ?? one;
}

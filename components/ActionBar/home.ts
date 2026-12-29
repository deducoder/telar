import { focusable, leaveTo } from '../shared/focusable';

const layerOf = (one: Element) => one.closest('[aria-modal="true"],dialog');
const usable = (one: HTMLElement) => one.isConnected && !one.matches(':disabled') && !one.closest('[inert]') && one.checkVisibility?.({ visibilityProperty: true }) !== false;

/**
 * Remembers where the focus was before it entered `bar`, for when the bar goes with the focus in it. `back` gives that place or, when the
 * action took it out of the page, what is nearest to it in the order of the keyboard, first after it and then before.
 */
export function homeOf(bar: HTMLElement): { back: () => HTMLElement | undefined; stop: () => void } {
	let order: HTMLElement[] = [];
	let place = -1;
	const outside = () => focusable(document.body).filter((one) => !bar.contains(one));

	function back(): HTMLElement | undefined {
		// Nothing had the focus before: what is just before the bar, where its list is
		if (place < 0) return outside().findLast((one) => bar.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_PRECEDING);
		for (let far = 0; far < order.length; far++) for (const at of [place + far, place - far]) if (order[at] && usable(order[at])) return order[at];
	}

	function enter({ target, relatedTarget: from }: FocusEvent) {
		// A layer that an action opened gives the focus back to that action, and it may be gone by then
		leaveTo(target as Element, back);
		// What comes back from a layer, or from another window, was already here
		if (!(from instanceof HTMLElement) || bar.contains(from) || layerOf(from) !== layerOf(bar)) return;
		order = outside();
		place = order.indexOf(from);
	}

	bar.addEventListener('focusin', enter);
	return { back, stop: () => bar.removeEventListener('focusin', enter) };
}

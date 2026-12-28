/** Whether the list of a `select` is open. A browser that does not know `:open` draws none in the page. */
export function listIsOpen(select: Element): boolean {
	try {
		return select.matches(':open');
	} catch {
		return false;
	}
}

/** Whether something is in the list that a `select` draws in the page. What scrolls there is no element: the browser moves it on its own, over any layer. */
export function inOwnList(target: EventTarget | null): boolean {
	const select = target instanceof Element ? target.closest('select') : null;
	return !!select && listIsOpen(select);
}

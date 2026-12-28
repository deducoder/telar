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

const cleared = new WeakSet<Node>();
/**
 * Takes away the background without color that the browser puts behind the open list of a `select`, as big as the window: Safari on an iPhone cuts
 * the page under its toolbar where it ends. It goes here and not in `telar.css` because Lightning CSS, which minifies the CSS of a product with
 * Vite, stops at this selector.
 */
export function keepPageInSight(select: Element): void {
	const root = select.getRootNode() as Document | ShadowRoot;
	if (cleared.has(root) || !root.adoptedStyleSheets) return;
	cleared.add(root);
	const sheet = new CSSStyleSheet();
	sheet.replaceSync('.t-select>select::picker(select)::backdrop{display:none}');
	root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

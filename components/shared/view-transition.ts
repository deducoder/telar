/**
 * The tokens a view transition is drawn with. It is drawn on `<html>`, above the `.telar` that holds the tokens when a product puts it on
 * `<body>`, so they are carried to `<html>` from the screen while the change lasts: the change of page and the change of mode do it.
 */
const CARRIED = ['--ease-in', '--ease-out', '--spring', '--motion-fast', '--motion-base', '--motion-slide', '--motion-stagger', '--text', '--state-rest', '--radius-pill'];

/** Carries the tokens of `from` to `<html>`. */
export function carryTokens(root: HTMLElement, from: Element): void {
	const tokens = getComputedStyle(from);
	for (const name of CARRIED) root.style.setProperty(name, tokens.getPropertyValue(name));
}

/** Takes the carried tokens off `<html>`, and `others`, the properties a change set apart from them. */
export function dropTokens(root: HTMLElement, ...others: string[]): void {
	for (const name of [...CARRIED, ...others]) root.style.removeProperty(name);
}

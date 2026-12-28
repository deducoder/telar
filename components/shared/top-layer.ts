/** What a person sees of a piece inside the boxes that hold it, from the window, and whether one of them scrolls. */
export interface Boxes {
	left: number;
	top: number;
	right: number;
	bottom: number;
	scrolls: boolean;
}

type Sides = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;

// Two places that are the same one can differ in less than this: the browser rounds them its own way
const SAME = 0.5;

/**
 * How much bigger a piece is drawn than what its own style says: the zoom of what holds it and, out of the top layer, its `scale` too. A
 * place taken from the window is written divided by it, and a size of its own is multiplied by it to compare it with the window.
 */
export function scaleOf(piece: HTMLElement): number {
	const style = getComputedStyle(piece);
	const sides = style.boxSizing === 'border-box' ? [style.width] : [style.width, style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth];
	const by = piece.getBoundingClientRect().width / sides.reduce((sum, one) => sum + parseFloat(one), 0);
	return by > 0 && Number.isFinite(by) ? by : 1;
}

/** What has no box to clip with: `overflow`, `contain` and a transform do nothing on it. */
const boxless = (display: string) => /^(inline|contents)$|^table-(row|column|header-group|footer-group)/.test(display);

/** Whether it draws nothing out of its box, without an `overflow`. */
export const clips = (style: CSSStyleDeclaration) => /paint|strict|content/.test(style.contain);

/** Whether an element holds what is `fixed` inside it, as the window does. */
function holdsFixed(style: CSSStyleDeclaration): boolean {
	const moved = [style.transform, style.translate, style.rotate, style.scale, style.perspective, style.filter, style.backdropFilter].some((one) => one && one !== 'none');
	return moved || /paint|layout|strict|content/.test(style.contain) || /transform|translate|rotate|scale|perspective|filter/.test(style.willChange);
}

/**
 * The boxes between a piece and the page that scroll or clip, as the one they leave together. Only those that do cut it: an absolute or
 * fixed piece goes out of every box that is not over the one it is placed from.
 */
export function boxesOf(piece: Element): Boxes {
	const seen: Boxes = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity, scrolls: false };
	let { position: placed } = getComputedStyle(piece);
	for (let one = piece.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) {
		const style = getComputedStyle(one);
		const { display, overflowX, overflowY, position } = style;
		if (display === 'contents') continue;
		const box = !boxless(display);
		if ((placed === 'fixed' || (placed === 'absolute' && position === 'static')) && !(box && holdsFixed(style))) continue;
		placed = position;
		if (!box) continue;
		const paint = clips(style);
		const [x, y] = [paint || overflowX !== 'visible', paint || overflowY !== 'visible'];
		if (!x && !y) continue;
		// Its borders and its scrollbars are measured as its style says, and its sides as they are drawn
		const { left, top, right, bottom, width, height } = one.getBoundingClientRect();
		const { offsetWidth = 0, offsetHeight = 0 } = one as HTMLElement;
		const [wide, tall] = [width / offsetWidth || 1, height / offsetHeight || 1];
		if (x) [seen.left, seen.right] = [Math.max(seen.left, left + one.clientLeft * wide), Math.min(seen.right, right - (offsetWidth - one.clientLeft - one.clientWidth) * wide)];
		if (y) [seen.top, seen.bottom] = [Math.max(seen.top, top + one.clientTop * tall), Math.min(seen.bottom, bottom - (offsetHeight - one.clientTop - one.clientHeight) * tall)];
		const moves = (overflow: string, whole: number, size: number) => /auto|scroll/.test(overflow) && whole > size;
		seen.scrolls ||= moves(overflowX, one.scrollWidth, one.clientWidth) || moves(overflowY, one.scrollHeight, one.clientHeight);
	}
	return seen;
}

/** Whether a panel at `place` is whole inside its boxes. */
export const wholeIn = (place: Sides, seen: Sides): boolean =>
	place.left >= seen.left - SAME && place.top >= seen.top - SAME && place.right <= seen.right + SAME && place.bottom <= seen.bottom + SAME;

/** Whether nothing of a piece is in sight inside its boxes. */
export const outOf = (place: Sides, seen: Sides): boolean => place.right <= seen.left || place.left >= seen.right || place.bottom <= seen.top || place.top >= seen.bottom;

/** Whether a bar of the page that stays, at an edge of the window or of a box, covers all that is left in sight of a piece. `panel` is over both and does not count. */
export function covered(piece: Element, panel: Element): boolean {
	const { left, top, right, bottom } = piece.getBoundingClientRect();
	const bar = (one: Element | null): boolean => !!one && !one.contains(piece) && (/fixed|sticky/.test(getComputedStyle(one).position) || bar(one.parentElement));
	let hidden = false;
	for (const y of [top + 2, (top + bottom) / 2, bottom - 2])
		for (const x of [left + 2, (left + right) / 2, right - 2]) {
			// A bar is also found where it only paints out of its box, as its shadow: there it covers nothing
			const holds = (one: Element) => {
				const box = one.getBoundingClientRect();
				return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
			};
			const first = document.elementsFromPoint(x, y).find((one) => !panel.contains(one) && holds(one));
			// Nothing is found out of the window
			if (!first) continue;
			if (!bar(first)) return false;
			hidden = true;
		}
	return hidden;
}

/** Takes a panel to the top layer of the browser, over the boxes that hold it, without moving it in the document: the focus, the keys and the theme are those of its place. False in a browser that has none. */
export function raise(panel: HTMLElement): boolean {
	if (!panel.showPopover) return false;
	panel.popover = 'manual';
	if (!panel.matches(':popover-open')) panel.showPopover();
	return true;
}

/** Puts it back in the boxes that hold it. */
export const settle = (panel: HTMLElement): void => panel.removeAttribute('popover');

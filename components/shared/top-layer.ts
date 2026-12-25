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

/** The boxes between a piece and the page that scroll or clip, as the one they leave together. Nothing over a layer fixed to the window cuts it. */
export function boxesOf(piece: Element): Boxes {
	const seen: Boxes = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity, scrolls: false };
	for (let one = piece.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) {
		const { overflowX, overflowY, position } = getComputedStyle(one);
		if (overflowX !== 'visible' || overflowY !== 'visible') {
			const { left, top } = one.getBoundingClientRect();
			const [x, y] = [left + one.clientLeft, top + one.clientTop];
			if (overflowX !== 'visible') [seen.left, seen.right] = [Math.max(seen.left, x), Math.min(seen.right, x + one.clientWidth)];
			if (overflowY !== 'visible') [seen.top, seen.bottom] = [Math.max(seen.top, y), Math.min(seen.bottom, y + one.clientHeight)];
			const moves = (overflow: string, whole: number, box: number) => /auto|scroll/.test(overflow) && whole > box;
			seen.scrolls ||= moves(overflowX, one.scrollWidth, one.clientWidth) || moves(overflowY, one.scrollHeight, one.clientHeight);
		}
		if (position === 'fixed') break;
	}
	return seen;
}

/** Whether a panel at `place` is whole inside its boxes. */
export const wholeIn = (place: Sides, seen: Sides): boolean =>
	place.left >= seen.left - SAME && place.top >= seen.top - SAME && place.right <= seen.right + SAME && place.bottom <= seen.bottom + SAME;

/** Whether nothing of a piece is in sight inside its boxes. */
export const outOf = (place: Sides, seen: Sides): boolean => place.right <= seen.left || place.left >= seen.right || place.bottom <= seen.top || place.top >= seen.bottom;

/** Takes a panel to the top layer of the browser, over the boxes that hold it, without moving it in the document: the focus, the keys and the theme are those of its place. False in a browser that has none. */
export function raise(panel: HTMLElement): boolean {
	if (!panel.showPopover) return false;
	panel.popover = 'manual';
	if (!panel.matches(':popover-open')) panel.showPopover();
	return true;
}

/** Puts it back in the boxes that hold it. */
export const settle = (panel: HTMLElement): void => panel.removeAttribute('popover');

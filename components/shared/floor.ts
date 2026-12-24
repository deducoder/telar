// A bar fixed to the bottom of the screen ends the room below a piece just as the screen does: a menu that opens under the piece
// measures the room it has down to the first of them under it, or to the bottom of the screen.
const BARS = '.t-tabbar,.t-sumbar-wrap,.t-fab-wrap';

export function floor(from: number): number {
	let line = window.innerHeight;
	for (const bar of document.querySelectorAll(BARS)) {
		if (getComputedStyle(bar).position !== 'fixed') continue;
		const top = bar.getBoundingClientRect().top;
		if (top >= from && top < line) line = top;
	}
	return line;
}

/** What cuts a panel that lives in the content: the box its nearest ancestor scrolls in, or the window, and how far each one is scrolled. */
export function around(piece: Element): { top: number; right: number; bottom: number; before: number } {
	for (let one = piece.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) {
		if (!/auto|scroll/.test(getComputedStyle(one).overflowY)) continue;
		const box = one.getBoundingClientRect();
		return { top: box.top, right: Math.min(box.left + one.clientLeft + one.clientWidth, document.documentElement.clientWidth), bottom: box.bottom, before: one.scrollTop };
	}
	return { top: 0, right: document.documentElement.clientWidth, bottom: Infinity, before: window.scrollY };
}

// A menu opens over its piece only when it does not fit under it and there is more room above than below. One that scrolls with the
// content (`room`) needs also to be whole over it: what goes past the start of a scroll is never reached, and past its end it is
export function opensUp(piece: DOMRect, height: number, gap: number, room = { top: 0, bottom: Infinity, before: Infinity }): boolean {
	const below = Math.min(floor(piece.bottom), room.bottom) - piece.bottom - gap;
	const above = piece.top - gap - room.top;
	return height > below && above > below && height <= above + room.before;
}

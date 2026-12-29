import { scaleOf } from './top-layer';

// A bar fixed to the bottom of the screen ends the room below a piece just as the screen does: a menu that opens under the piece
// measures the room it has down to the first of them under it, or to the bottom of the screen.
const BARS = '.t-tabbar,.t-sumbar-wrap,.t-chosenbar.is-open';

export function floor(from: number, end = window.innerHeight): number {
	let line = end;
	for (const bar of document.querySelectorAll(BARS)) {
		if (getComputedStyle(bar).position !== 'fixed') continue;
		const top = bar.getBoundingClientRect().top;
		if (top >= from && top < line) line = top;
	}
	return line;
}

/** Whether a `sticky` piece sticks to the window, and not to a box of the page that holds it: one that clips takes it too. */
function ofWindow(piece: Element): boolean {
	for (let one = piece.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(one).overflowY)) return false;
	return true;
}

/**
 * How far the page can go up before `piece` is `gap` under the bars at the top of the window, or under its edge. A bar is what stays at that
 * edge, or stacks from it, over the column of the piece: also the ones that only get there as the page moves, unless the page is `still`. A
 * notice, a bubble or a bar at the bottom is none. Less than 0 when it is already nearer.
 */
export function rise(piece: Element, gap: number, still = false): number {
	const at = piece.getBoundingClientRect();
	const bars: { top: number; bottom: number }[] = [];
	for (const one of document.body.querySelectorAll('*')) {
		const { position, visibility, opacity, top } = getComputedStyle(one);
		if ((position !== 'fixed' && position !== 'sticky') || one.contains(piece)) continue;
		const box = one.getBoundingClientRect();
		// What fills the window is no bar, and neither is what goes with the page out of the column of the piece or under it
		if (!box.height || box.height > window.innerHeight / 2 || visibility === 'hidden' || opacity === '0' || box.top > at.top || box.right <= at.left || box.left >= at.right) continue;
		// A sticky one leaves with what holds it
		if (position === 'sticky' && (top === 'auto' || one.parentElement!.getBoundingClientRect().bottom <= at.top || !ofWindow(one))) continue;
		// Its `top` is in px of its style, and a zoom of the app makes them bigger in the window
		const from = position === 'sticky' && !still ? parseFloat(top) * scaleOf(one as HTMLElement) : box.top;
		bars.push({ top: from, bottom: from + box.height });
	}
	let end = 0;
	for (const bar of bars.sort((a, b) => a.top - b.top)) if (bar.top <= end + gap) end = Math.max(end, bar.bottom);
	return at.top - end - gap;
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

/** What a person sees of the window: a keyboard, or the view that Safari scrolls for it, leaves part of it out. A page made bigger with two fingers loses nothing. */
export function view(): { start: number; end: number } {
	const seen = window.visualViewport;
	if (!seen || Math.abs(seen.scale - 1) > 0.01) return { start: 0, end: window.innerHeight };
	return { start: seen.offsetTop, end: seen.offsetTop + seen.height };
}

/**
 * What is seen, for a panel next to `trigger`. Safari can say with its keyboard open that the view is far down a window whose pieces are
 * already measured from what is seen. The trigger gives it away: `held`, pressed just now or with the focus, some of it is in sight, and the
 * point of the press, `at`, always is. If by those numbers it would not be, what is seen starts with the window, for as long as the view says
 * that same place.
 */
export function viewFor(): (trigger: DOMRect, held: boolean, at?: number) => { start: number; end: number } {
	let wrong: number | undefined;
	return (trigger, held, at) => {
		const seen = view();
		const out = (start: number, end: number) => (at ?? trigger.bottom) <= start || (at ?? trigger.top) >= end;
		if (seen.start !== wrong || out(0, seen.end - seen.start)) wrong = held && seen.start > 0 && out(seen.start, seen.end) ? seen.start : undefined;
		return wrong === undefined ? seen : { start: 0, end: seen.end - seen.start };
	};
}

/** The size of what is seen, and how much of its height is only the bars of the browser, which come and go while the page scrolls. */
export interface Room {
	width: number;
	height: number;
	bars: number;
}

/** Whether the keyboard of a phone is open: it takes more of the window than any bar of the browser. */
export function keyboardIsOpen(): boolean {
	const seen = window.visualViewport;
	return !!seen && seen.height * seen.scale < tall('100svh') - 60;
}

/** A height of the style, in px. */
function tall(height: string): number {
	const probe = document.createElement('div');
	probe.style.cssText = `position:fixed;visibility:hidden;width:0;height:${height}`;
	document.body.append(probe);
	const px = probe.getBoundingClientRect().height;
	probe.remove();
	return px;
}

/** How much taller the window gets when a phone hides the bars of its browser: nothing on a computer. */
const barsOf = () => tall('calc(100lvh - 100svh)');

/** The room there is now. The bars are measured only when they are not given. Two fingers that make the page bigger leave the same room. */
export function roomNow(bars = barsOf()): Room {
	const seen = window.visualViewport;
	return { width: document.documentElement.clientWidth, height: seen ? seen.height * seen.scale : window.innerHeight, bars };
}

/** Whether it is another room: a window with another size, a phone that turned or a keyboard. Where it is scrolled says nothing, and the bars that a scroll hides or brings back are the same room. */
export const otherRoom = (before: Room, now: Room): boolean => Math.abs(now.width - before.width) > 1 || Math.abs(now.height - before.height) > before.bars + 1;

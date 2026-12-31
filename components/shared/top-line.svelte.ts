import { untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

// The line at the top of what scrolls is one: when the title of a list reaches it, the one of the page gives it its place and takes it back
// after. Each box that scrolls has its own, and the page is `<html>`.
const bars = new SvelteMap<Element, HTMLElement>();
const taken = new SvelteMap<Element, number>();
const pushed = new SvelteMap<Element, number>();

/** `line` is the one at the top of `box`, until what it returns is called. */
export function ownLine(box: Element, line: HTMLElement): () => void {
	bars.set(box, line);
	return () => {
		if (bars.get(box) === line) bars.delete(box);
	};
}

/** The line at the top of `box`, if it has one. */
export const lineOf = (box: Element): HTMLElement | undefined => bars.get(box);

/** Takes the place of that line, until what it returns is called. */
export function takeLine(box: Element): () => void {
	// Who takes it does not follow how many have it
	const more = (by: number) => untrack(() => void taken.set(box, (taken.get(box) ?? 0) + by));
	more(1);
	return () => more(-1);
}

/** Whether something has its place now. */
export const lineTaken = (box: Element): boolean => !!taken.get(box);

/** Pushes that line out as something arrives to its place, from 0, at rest, to 1, out of it: it goes with the finger. */
export function pushLine(box: Element, by: number): void {
	if (by) pushed.set(box, by);
	else pushed.delete(box);
}

/** How far it has been pushed. */
export const linePushed = (box: Element): number => pushed.get(box) ?? 0;

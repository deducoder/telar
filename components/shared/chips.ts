import { getContext, setContext } from 'svelte';

/** How a chip leaves: with no time, at once. */
export interface Leaving {
	duration: number;
	easing?: (part: number) => number;
	css?: (seen: number) => string;
}

/** What the chips of a group tell it, so the rest close the gap of the one that leaves and the focus goes on. */
export interface Chips {
	/** A chip has just come. */
	came(): void;
	/** The product took this one out of its list: how it leaves. */
	leave(chip: HTMLElement): Leaving;
	/** This X can be touched again: it takes back the focus it lost while it was off. */
	back(x: HTMLElement): void;
	/** It has left, and is still in its place for the last time. */
	left(): void;
}

const KEY = Symbol('chips');

/** What is drawn inside goes in this group. */
export const holdChips = (group: Chips): void => void setContext(KEY, group);

/** The group a chip is in, if any. */
export const inChips = (): Chips | undefined => getContext(KEY);

import { getContext, setContext } from 'svelte';

const WITHIN = 'telar-list';

/** A List says to what is written in it that it is one of its rows. */
export const holdRows = (): void => void setContext(WITHIN, true);

/**
 * Whether a component is a row of a List: it goes in an `li` then. What is written inside the row, as in the box of a popover, is no row of
 * that list. Asked once, while the component is created.
 */
export function isRow(): boolean {
	const row = getContext(WITHIN) === true;
	if (row) setContext(WITHIN, false);
	return row;
}

import { getContext } from 'svelte';

/** The context a Sheet gives to what is written in it. */
export const WITHIN = 'telar-sheet';

/** Whether a component is written in a Sheet: what it opens is then one more section of it, with an arrow in place of the close. Asked while the component is created. */
export const inSheet = (): boolean => getContext(WITHIN) !== undefined;

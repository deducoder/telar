import { getContext, setContext } from 'svelte';
const KEY = Symbol('chips');
/** What is drawn inside goes in this group. */
export const holdChips = (group) => void setContext(KEY, group);
/** The group a chip is in, if any. */
export const inChips = () => getContext(KEY);

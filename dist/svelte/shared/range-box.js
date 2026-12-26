import { getContext, setContext } from 'svelte';
const KEY = Symbol('range box');
/** What is drawn inside is the piece of one box of a range. */
export const holdBox = (box) => void setContext(KEY, box);
/** The box a piece is in, when it is the one of a range. */
export const rangeBox = () => getContext(KEY);
/** The frame of the piece takes the box: a field in something the piece opens is not of the range. */
export function takeBox() {
    const box = rangeBox();
    if (box)
        setContext(KEY, undefined);
    return box;
}

import { untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
// The line at the top of what scrolls is one: when the title of a list reaches it, the one of the page gives it its place and takes it back
// after. Each box that scrolls has its own, and the page is `<html>`.
const bars = new SvelteMap();
const taken = new SvelteMap();
const pushed = new SvelteMap();
/** What pushes the line of each box, by who does it. */
const pushes = new WeakMap();
/** `line` is the one at the top of `box`, until what it returns is called. */
export function ownLine(box, line) {
    bars.set(box, line);
    return () => {
        if (bars.get(box) === line)
            bars.delete(box);
    };
}
/** The line at the top of `box`, if it has one. */
export const lineOf = (box) => bars.get(box);
/** Takes the place of that line, until what it returns is called. */
export function takeLine(box) {
    // Who takes it does not follow how many have it
    const more = (by) => untrack(() => void taken.set(box, (taken.get(box) ?? 0) + by));
    more(1);
    return () => more(-1);
}
/** Whether something has its place now. */
export const lineTaken = (box) => !!taken.get(box);
/** Pushes that line out as something arrives to its place, from 0, at rest, to 1, out of it: it goes with the finger. `who` is what arrives, as there may be several in the page. */
export function pushLine(box, who, by) {
    const all = pushes.get(box) ?? new Map();
    pushes.set(box, all);
    if (by)
        all.set(who, by);
    else
        all.delete(who);
    // The one that is nearest: another list further down does not give the line back
    const most = Math.max(0, ...all.values());
    if (most)
        pushed.set(box, most);
    else
        pushed.delete(box);
}
/** How far it has been pushed. */
export const linePushed = (box) => pushed.get(box) ?? 0;

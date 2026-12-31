import { lineOf } from '../shared/top-line.svelte';
import { scrollerOf } from '../shared/scroller';
/** How far the list goes under the title before it is gone, in px, and how much less it takes to come back: at the edge it does not blink. */
const GONE = 16;
const LESS = 2;
/** In how many px the title fades. */
const FADES = 12;
/** What is left over the title when the list is back at its start: the room of the pills. */
const OVER = 60;
/** How near the title is to the line of the page when that one leaves: before one is over the other. */
const NEAR = 52;
/** How far the page goes before its line has something under it, as in `AppBar`. */
const FEW = 8;
/**
 * Follows the line of the title of a table, `head`, as the list goes under it. The title goes up with the list and fades with the finger
 * (`--t-table-y` and `--t-table-o`). `change` hears when it is gone, which is when what takes its place comes, when it is back, and when it is near the line at the top.
 */
export function follow(root, head, change) {
    const box = scrollerOf(root);
    let [over, near] = [false, false];
    /** Where the line stays, from the top of the window. */
    const stays = () => (box ? box.getBoundingClientRect().top + box.clientTop + parseFloat(getComputedStyle(box).paddingTop) : 0) + parseFloat(getComputedStyle(head).top);
    /** Where the table is with nothing scrolled: one that is nearer to the top than its line stays there. */
    function rest(top) {
        const from = box ? box.getBoundingClientRect().top + box.clientTop + parseFloat(getComputedStyle(box).paddingTop) - box.scrollTop : -window.scrollY;
        root.style.setProperty('--t-table-rest', `${top - from}px`);
        // With a line of the page it is in the same place
        const line = lineOf(box ?? document.documentElement);
        if (line)
            root.style.setProperty('--t-table-pin', getComputedStyle(line).top);
        else
            root.style.removeProperty('--t-table-pin');
    }
    function look() {
        const { top, bottom } = root.getBoundingClientRect();
        rest(top);
        const line = stays();
        const past = line - top;
        root.style.setProperty('--t-table-y', `${-Math.min(GONE, Math.max(0, past))}px`);
        root.style.setProperty('--t-table-o', `${Math.max(0, 1 - Math.max(0, past) / FADES)}`);
        // With its last row it leaves its place, and what is under the table is not its own
        const here = bottom > line + head.offsetHeight;
        const now = { over: here && past > (over ? GONE - LESS : GONE), near: here && past > -NEAR && (box ? box.scrollTop : window.scrollY) > FEW };
        if (now.over === over && now.near === near)
            return;
        ({ over, near } = now);
        change(now);
    }
    // Heard on its way down: a box that scrolls tells nobody around it
    window.addEventListener('scroll', look, { capture: true, passive: true });
    look();
    return {
        look,
        /** Takes the list back to its start. */
        start() {
            const by = root.getBoundingClientRect().top - stays() - OVER;
            (box ?? window).scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
        },
        stop() {
            window.removeEventListener('scroll', look, { capture: true });
            for (const one of ['--t-table-rest', '--t-table-pin', '--t-table-y', '--t-table-o'])
                root.style.removeProperty(one);
            change({ over: false, near: false });
        }
    };
}

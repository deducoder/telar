import { lineOf, pushLine } from '../shared/top-line.svelte';
import { scrollerOf } from '../shared/scroller';
/** In how many px of the list under it the title fades, and the ones in which the pills take its place, right after: one name is never over the other. */
const FADES = 10;
const COMES = [8, 20];
/** How far the title goes up as it fades, in px. */
const GONE = 16;
/** In how many px before its last row leaves the pills fade. */
const LEAVES = 24;
/** What is left over the title when the list is back at its start: the room of the pills. */
const OVER = 60;
/** How near the title is to the line of the page when it starts to push it, in px, and how far it takes it. */
const NEAR = 54;
const PUSH = 44;
/** How near it is when it has to be over the fade under that line. */
const ABOVE = 90;
/** How far the page goes before its line has something under it, as in `AppBar`. */
const FEW = 8;
/**
 * Follows the line of the title of a table, `head`, as the list goes under it. The title goes up with the list and fades with the finger
 * (`--t-table-y` and `--t-table-o`), and the pills come after it (`--t-table-p`). `change` hears when it is gone, which is when what takes its place comes, when it is back, and when it is near the line at the top, which it pushes out as it arrives.
 */
export function follow(root, head, change) {
    const box = scrollerOf(root);
    const page = box ?? document.documentElement;
    let [over, near, has] = [false, false, false];
    const part = (value) => Math.min(1, Math.max(0, value));
    /** Where the line stays, from the top of the window. */
    const stays = () => (box ? box.getBoundingClientRect().top + box.clientTop + parseFloat(getComputedStyle(box).paddingTop) : 0) + parseFloat(getComputedStyle(head).top);
    /** Where the table is with nothing scrolled: one that is nearer to the top than its line stays there. */
    function rest(top) {
        const from = box ? box.getBoundingClientRect().top + box.clientTop + parseFloat(getComputedStyle(box).paddingTop) - box.scrollTop : -window.scrollY;
        head.style.setProperty('--t-table-rest', `${top - from}px`);
        // With a line of the page it is in the same place
        const line = lineOf(page);
        if (line)
            head.style.setProperty('--t-table-pin', getComputedStyle(line).top);
        else
            head.style.removeProperty('--t-table-pin');
    }
    function look() {
        const { top, bottom } = root.getBoundingClientRect();
        rest(top);
        const line = stays();
        const past = line - top;
        head.style.setProperty('--t-table-y', `${-Math.min(GONE, Math.max(0, past))}px`);
        head.style.setProperty('--t-table-o', `${1 - part(past / FADES)}`);
        // With its last row it leaves its place, and what is under the table is not its own
        const left = bottom - line - head.offsetHeight;
        const comes = Math.min(part((past - COMES[0]) / (COMES[1] - COMES[0])), part(left / LEAVES));
        head.style.setProperty('--t-table-p', `${comes}`);
        const gone = (box ? box.scrollTop : window.scrollY) - FEW;
        const push = left > 0 ? Math.min(part((past + NEAR) / PUSH), part(gone / PUSH)) : 0;
        pushLine(page, head, push);
        const now = { over: comes > 0.5, near: left > 0 && gone > 0 && past > -ABOVE, has: push === 1 };
        if (now.over === over && now.near === near && now.has === has)
            return;
        ({ over, near, has } = now);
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
            for (const one of ['--t-table-rest', '--t-table-pin', '--t-table-y', '--t-table-o', '--t-table-p'])
                head.style.removeProperty(one);
            pushLine(page, head, 0);
            change({ over: false, near: false, has: false });
        }
    };
}

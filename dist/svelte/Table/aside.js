import { milliseconds, token } from '../shared/motion';
/** What moves when the checkboxes of the rows come or leave. The arrow of a row is placed by its row, so its name moves without it. */
const PARTS = ':is(tbody,tfoot) :is(.t-table-open>span,.t-table-open~small,.t-table-name:not(:has(>.t-table-open)),.t-table-key,.t-table--opens .t-table-state)';
/**
 * Moves the content of the rows aside. The rows take their new form at once, and each part arrives from where it was: only its place is
 * drawn differently, so the browser does not lay out the list again in each frame.
 */
export function asideOf(root) {
    let moving = [];
    const seen = () => {
        const places = new Map();
        for (const one of root.querySelectorAll(PARTS)) {
            const { left, top, bottom } = one.getBoundingClientRect();
            if (bottom > 0 && top < innerHeight)
                places.set(one, left);
        }
        return places;
    };
    /** Where each part is now, also halfway to its place. What it returns moves them from there, once the rows have changed. */
    return () => {
        const before = seen();
        return () => {
            for (const one of moving)
                one.cancel();
            moving = [];
            if (!root.isConnected || !root.animate || matchMedia('(prefers-reduced-motion:reduce)').matches)
                return;
            const timing = { duration: milliseconds(token(root, '--motion-slide')), easing: token(root, '--ease-out') || 'ease-out' };
            for (const [one, left] of seen()) {
                const by = (before.get(one) ?? left) - left;
                if (Math.abs(by) >= 1)
                    moving.push(one.animate([{ transform: `translateX(${by}px)` }, { transform: 'none' }], timing));
            }
        };
    };
}

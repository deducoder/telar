import { untrack } from 'svelte';
const live = [];
/** How many sections go under a sheet: one more does not open. */
const MAX_SECTIONS = 3;
// How many sections are open: the sheet under them steps aside to the left.
let count = $state(0);
// How tall the sheet under a section sits: the section takes the same height and place.
let height = $state();
export const sections = {
    get open() {
        return count;
    },
    get under() {
        return height;
    },
    set under(next) {
        height = next;
    }
};
/** Whether `hand` is written in `other`, at any depth. */
function within(hand, other) {
    return !!hand.host && (hand.host === other || within(hand.host, other));
}
/** Whether a section has no place under the open sheet: it holds the sections it shows and the ones drawn as a layer of their own.
 * Of sections written one in the other that open at once, the deepest asks first: the ones it is written in come before it and
 * count, and the ones written in it come after it and do not. */
export function full(hand) {
    return untrack(() => {
        const before = new Set([
            ...entries.filter((one) => one.owner === owner).map((one) => one.hand),
            ...live.filter((one) => one.section).map((one) => one.hand)
        ]);
        for (let one = hand.host; one; one = one.host)
            before.add(one);
        return [...before].filter((one) => one.open && !within(one, hand)).length >= MAX_SECTIONS;
    });
}
/** Takes a sheet in: a sheet that is not a section closes the others, but not the sections written in it, which may have opened with it. A section that does not fit is not taken. Returns what takes it out. */
export function register(entry) {
    if (!entry.section) {
        for (const other of [...live])
            if (!other.section || !other.within.includes(entry.id))
                other.close();
    }
    else if (full(entry.hand))
        return;
    live.push(entry);
    if (entry.section)
        untrack(() => count++);
    return () => {
        const at = live.indexOf(entry);
        if (at >= 0)
            live.splice(at, 1);
        if (entry.section)
            untrack(() => count--);
    };
}
// A plain list and a counter that says when it changed: what a cleanup reads is always the list as it is now.
const entries = [];
let version = $state(0);
// The open sheet that shows the sections, and its dialog, where their panes are taken.
// Plain variables: a cleanup reads them as they are now, not as they were when its flush began.
let owner;
let panel;
// What «keep editing» does for the sheet that shows the sections: the notice of any of its screens takes the person back to the
// nearest screen with a field typed in, and that is only known by the sheet that sees them all.
let resume;
export const deck = {
    /** The sections that a sheet shows, the last one on top. */
    handsOf(sheet) {
        void version;
        return entries.filter((one) => one.owner === sheet).map((one) => one.hand);
    },
    /** Whether a sheet that is not a section is open: a section that opens now is handed to it. */
    get rooted() {
        return owner !== undefined;
    },
    /** The dialog of that sheet. */
    get panel() {
        return panel;
    },
    /** «Keep editing» in the notice of a screen: the sheet that shows the sections takes the person back to the nearest screen with a field typed in. */
    resume() {
        resume?.();
    },
    /** An open sheet takes the sections. Returns what lets go of them: the sections it holds close, deepest first, and a sheet that opened later keeps what it took. */
    claim(sheet, dialog, keepEditing) {
        owner = sheet;
        panel = dialog;
        resume = keepEditing;
        return () => {
            for (const one of entries.filter((entry) => entry.owner === sheet).reverse())
                one.hand.close();
            if (owner === sheet) {
                owner = undefined;
                panel = undefined;
                resume = undefined;
            }
        };
    },
    /** Hands a section to the open sheet, on top of the others and under the ones written in it, which may have opened with it. Returns what takes it out, or nothing when it does not fit. */
    add(hand) {
        if (full(hand))
            return;
        const entry = { hand, owner };
        const inside = untrack(() => entries.findIndex((one) => one.owner === owner && within(one.hand, hand)));
        entries.splice(inside < 0 ? entries.length : inside, 0, entry);
        untrack(() => version++);
        return () => {
            const at = entries.indexOf(entry);
            if (at < 0)
                return;
            entries.splice(at, 1);
            untrack(() => version++);
        };
    }
};

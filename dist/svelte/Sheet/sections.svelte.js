import { untrack } from 'svelte';
const live = [];
const MAX_SECTIONS = 2;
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
/** Takes a sheet in: a sheet that is not a section closes the others, and a third section closes the second. Returns what takes it out. */
export function register(entry) {
    if (!entry.section) {
        for (const other of [...live])
            other.close();
    }
    else {
        const open = live.filter((other) => other.section);
        if (open.length >= MAX_SECTIONS)
            open[open.length - 1].close();
    }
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
    add(hand, host) {
        const mine = untrack(() => owner);
        // A third section takes the place of the second, unless it is written in it: closing that one would take this one with it.
        const held = entries.filter((one) => one.owner === mine);
        if (held.length >= MAX_SECTIONS && held[held.length - 1].hand !== host)
            held[held.length - 1].hand.close();
        const entry = { hand, owner: mine };
        entries.push(entry);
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

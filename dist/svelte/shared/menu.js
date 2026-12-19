// The margin of the screen a menu never crosses, and how far a menu sits from what opens it
export const EDGE = 16;
export const GAP = 8;
// Every menu of Telar sits at the right edge of what opens it, so the options are always where the hand looks for them; only when it
// would cross the left margin of the screen from there does it sit at that margin instead
export function fitsAtRight(piece, width) {
    return piece.right - width >= EDGE;
}
// A closed menu takes the side of what opens it at once, without moving there, so it arrives from that side: `place` puts it and
// updates the page, and the menu keeps no transition until the browser has its new closed place
export function placeClosed(wrap, place) {
    wrap.style.transition = 'none';
    place();
    getComputedStyle(wrap).translate;
    wrap.style.transition = '';
}
// The keys of a menu with the focus inside it, the same in every menu of Telar: the arrows go to the next or the previous option and
// wrap at the ends, Home and End go to the first and the last, and a letter goes to the next option whose name starts with it.
// Says whether it moved, so the menu leaves every other key alone.
export function moveInMenu(event, options) {
    if (!options.length)
        return false;
    const current = options.indexOf(document.activeElement);
    const go = (to) => {
        event.preventDefault();
        options[(to + options.length) % options.length].focus();
        return true;
    };
    switch (event.key) {
        case 'ArrowDown':
            return go(current + 1);
        case 'ArrowUp':
            return go(current < 0 ? -1 : current - 1);
        case 'Home':
            return go(0);
        case 'End':
            return go(-1);
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey)
        return false;
    const letter = event.key.toLowerCase();
    for (let step = 1; step <= options.length; step++) {
        const index = (current + step) % options.length;
        if (options[index].textContent.trim().toLowerCase().startsWith(letter))
            return go(index);
    }
    return false;
}

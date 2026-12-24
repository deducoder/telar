import { flushSync, tick } from 'svelte';
import { around, floor, opensUp } from './floor';
// The margin of the screen a panel never crosses, and how far it sits from what opens it
export const EDGE = 16;
export const GAP = 8;
// Every menu of Telar sits at the right edge of what opens it, so the options are always where the hand looks for them; only when it
// would cross the left margin of the screen from there does it sit at that margin instead
export function fitsAtRight(piece, width) {
    return piece.right - width >= EDGE;
}
// A closed panel takes the side of what opens it at once, without moving there, so it arrives from that side: `place` puts it and
// updates the page, and the panel keeps no transition until the browser has its new closed place
export function placeClosed(wrap, place) {
    wrap.style.transition = 'none';
    place();
    getComputedStyle(wrap).translate;
    wrap.style.transition = '';
}
/** Whether a box between a piece and the page would cut its panel or move with it: one that scrolls or clips, or a layer. */
function boxed(piece) {
    for (let one = piece.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement) {
        const { overflowX, overflowY, position } = getComputedStyle(one);
        if (position === 'fixed' || overflowX !== 'visible' || overflowY !== 'visible')
            return true;
    }
    return false;
}
/** A panel that appears over the content, next to what opens it: where it goes, when it shows and what closes it. */
export function anchored(piece) {
    let up = $state(false);
    // Where the panel starts, from the left of what holds it, when it does not sit at the right edge of its trigger
    let left = $state();
    // Placed while it is still closed, and shown only once its closed place is on its own side: it arrives from there, never over its button
    let shown = $state(false);
    // Where the panel starts in the window when it is drawn over the box that holds it; then `left` is also from the window
    let top = $state();
    const lifted = $derived(top !== undefined);
    /** `still` gives the focus back without bringing what opened it into view. */
    function close(returnFocus = true, still = false) {
        piece.open = false;
        if (returnFocus)
            tick().then(() => piece.trigger?.focus({ preventScroll: still }));
    }
    /** Takes the panel to the top layer of the browser, over every other one, without moving it in the document: the focus, the keys and the theme are those of its place. */
    function lift() {
        const wrap = piece.panel.parentElement;
        if (!piece.over || !wrap.showPopover || !boxed(piece.wrap)) {
            top = undefined;
            wrap.removeAttribute('popover');
            return false;
        }
        wrap.popover = 'manual';
        if (!wrap.matches(':popover-open'))
            wrap.showPopover();
        return true;
    }
    /** The room at each side of what opens it, from its gap to the margin of the window. What is under an open layer leaves it all. */
    function rooms(trigger) {
        const end = piece.wrap.closest('[aria-modal="true"],dialog') ? window.innerHeight : floor(trigger.bottom);
        return { above: trigger.top - GAP - EDGE, below: end - trigger.bottom - GAP - EDGE };
    }
    /** Next to what opens it, from the window. */
    function follow() {
        const trigger = piece.trigger.getBoundingClientRect();
        const { width, height } = piece.panel.getBoundingClientRect();
        top = up ? trigger.top - GAP - height : trigger.bottom + GAP;
        const right = document.documentElement.clientWidth - EDGE;
        const from = piece.start && trigger.left + width <= right ? trigger.left : trigger.right - width;
        left = Math.max(EDGE, Math.min(from, right - width));
    }
    function place() {
        if (lift()) {
            const { above, below } = rooms(piece.trigger.getBoundingClientRect());
            up = piece.panel.getBoundingClientRect().height > below && above > below;
            return follow();
        }
        const trigger = piece.trigger.getBoundingClientRect();
        up = opensUp(trigger, piece.panel.getBoundingClientRect().height, GAP, around(piece.wrap));
        side();
    }
    /** Where it starts, so it stays inside the screen. */
    function side() {
        const trigger = piece.trigger.getBoundingClientRect();
        const size = piece.panel.getBoundingClientRect();
        const room = around(piece.wrap);
        const from = piece.wrap.getBoundingClientRect().left;
        if (piece.start && trigger.left + size.width <= room.right - EDGE)
            left = trigger.left - from;
        else
            left = !piece.center && !fitsAtRight(trigger, size.width) ? EDGE - from : undefined;
    }
    function toggle() {
        if (piece.open)
            return close(false);
        // Tapped before the panel is in the page: it opens as the product opens it, placed once it is there
        if (!piece.panel)
            return void (piece.open = true);
        placeClosed(piece.panel.parentElement, () => {
            place();
            flushSync();
        });
        piece.open = shown = true;
    }
    // Escape with the panel open, from its trigger or from inside it, closes only the panel: the layer under it never hears it.
    function onescape(event) {
        if (event.key !== 'Escape' || !piece.open)
            return;
        event.preventDefault();
        event.stopPropagation();
        close();
    }
    // Opened by the product through `open`: placed first, shown on the next frame
    $effect(() => {
        if (!piece.open) {
            shown = false;
            return;
        }
        if (shown || !piece.panel || !piece.trigger)
            return;
        place();
        const frame = requestAnimationFrame(() => {
            placeClosed(piece.panel.parentElement, () => { });
            shown = true;
        });
        return () => cancelAnimationFrame(frame);
    });
    $effect(() => {
        if (!piece.open)
            return;
        const outside = (event) => {
            // The name of a field is one more place of its button, which closes the panel with the click that follows
            const names = piece.trigger?.labels ?? [];
            if ([...names].some((name) => name.contains(event.target)))
                return;
            // A page that moved between the press and its end would take what is pressed from under it
            if (!piece.wrap?.contains(event.target))
                close(true, true);
        };
        // A window that changes does not turn an open panel over, but it could leave it past its side
        const resized = () => piece.trigger && piece.panel && !lifted && side();
        document.addEventListener('pointerdown', outside);
        window.addEventListener('resize', resized);
        return () => {
            document.removeEventListener('pointerdown', outside);
            window.removeEventListener('resize', resized);
        };
    });
    // Over its box, the panel does not move with what opens it, which goes away with a scroll, a sheet that is dragged or a keyboard
    // that leaves: it is looked at in every frame while the panel is open
    $effect(() => {
        if (!piece.open || !lifted)
            return;
        let frame = requestAnimationFrame(function look() {
            frame = requestAnimationFrame(look);
            if (!piece.trigger || !piece.panel)
                return;
            // The layer that holds it is leaving. Nothing in it is drawn again from its state, so the panel is told here to leave too
            if (piece.wrap.closest('[inert]')) {
                cancelAnimationFrame(frame);
                piece.panel.parentElement.classList.add('is-closed');
                return close(false);
            }
            const trigger = piece.trigger.getBoundingClientRect();
            const box = around(piece.wrap);
            // Without what opens it in sight, it would be next to nothing
            if (trigger.bottom <= box.top || trigger.top >= Math.min(box.bottom, window.innerHeight))
                return close(true, true);
            // It changes sides only when it is no longer whole at its own and it is at the other
            const { above, below } = rooms(trigger);
            const { height } = piece.panel.getBoundingClientRect();
            if (height > (up ? above : below) && height <= (up ? below : above))
                up = !up;
            follow();
        });
        return () => cancelAnimationFrame(frame);
    });
    return {
        get shown() {
            return shown;
        },
        get up() {
            return up;
        },
        get left() {
            return left;
        },
        get top() {
            return top;
        },
        close,
        toggle,
        onescape
    };
}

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
/** What a person sees of the window: a keyboard, or the view that Safari scrolls for it, leaves part of it out. A page made bigger with two fingers loses nothing. */
function view() {
    const seen = window.visualViewport;
    if (!seen || Math.abs(seen.scale - 1) > 0.01)
        return { start: 0, end: window.innerHeight };
    return { start: seen.offsetTop, end: seen.offsetTop + seen.height };
}
/** Where the page ends in the window. Safari shortens `innerHeight` with its keyboard and scrolls the view over the page, which keeps its size. */
const lowest = () => Math.max(window.innerHeight, document.documentElement.clientHeight, view().end);
/** A panel that appears over the content, next to what opens it: where it goes, when it shows and what closes it. */
export function anchored(piece) {
    let up = $state(false);
    // Where the panel starts, from the left of what holds it, when it does not sit at the right edge of its trigger
    let left = $state();
    // Placed while it is still closed, and shown only once its closed place is on its own side: it arrives from there, never over its button
    let shown = $state(false);
    // Where a panel that asks for `over` starts, from the top of what holds it. When a box would cut it, it is lifted over that box, and
    // then `top` and `left` are from the window
    let top = $state();
    let lifted = $state(false);
    // Whether nothing but the window cuts a panel that asks for `over`: false in a box when the browser has no top layer to lift it to. There
    // it opens as one that does not ask, and its box scrolls to it
    let free = false;
    /** `still` gives the focus back without bringing what opened it into view. */
    function close(returnFocus = true, still = false) {
        piece.open = false;
        if (returnFocus)
            tick().then(() => piece.trigger?.focus({ preventScroll: still }));
    }
    /** Takes the panel to the top layer of the browser, over every other one, without moving it in the document: the focus, the keys and the theme are those of its place. */
    function lift() {
        const wrap = piece.panel.parentElement;
        const box = boxed(piece.wrap);
        free = !box || !!wrap.showPopover;
        if (!box || !free) {
            wrap.removeAttribute('popover');
            return false;
        }
        wrap.popover = 'manual';
        if (!wrap.matches(':popover-open'))
            wrap.showPopover();
        return true;
    }
    /** Where the window starts and ends for the panel, and the room at each side of what opens it: its gap to it and to the edge are left out. A bar of the page under an open layer takes nothing. */
    function rooms(trigger) {
        const seen = view();
        const { start } = seen;
        const end = piece.wrap.closest('[aria-modal="true"],dialog') ? seen.end : floor(trigger.bottom, seen.end);
        return { above: trigger.top - start - 2 * GAP, below: end - trigger.bottom - 2 * GAP, start, end };
    }
    /** Next to what opens it, in its column. With room at neither side it goes over part of it, only as far as it needs to be whole in the window. */
    function stand() {
        const trigger = piece.trigger.getBoundingClientRect();
        const { width, height } = piece.panel.getBoundingClientRect();
        const beside = up ? trigger.top - GAP - height : trigger.bottom + GAP;
        const { start, end } = rooms(trigger);
        const from = Math.max(start + GAP, Math.min(beside, end - GAP - height));
        if (!lifted) {
            top = from - piece.wrap.getBoundingClientRect().top;
            return side();
        }
        top = from;
        const right = document.documentElement.clientWidth - EDGE;
        left = Math.max(EDGE, Math.min(piece.start && trigger.left + width <= right ? trigger.left : trigger.right - width, right - width));
    }
    /** An open panel changes sides only when it is no longer whole at its own and it is at the other. */
    function turn() {
        const { above, below } = rooms(piece.trigger.getBoundingClientRect());
        if (piece.fit) {
            up = piece.fit(above, below, up);
            return stand();
        }
        const { height } = piece.panel.getBoundingClientRect();
        if (height > (up ? above : below) && height <= (up ? below : above))
            up = !up;
        stand();
    }
    function place() {
        const trigger = piece.trigger.getBoundingClientRect();
        if (piece.over) {
            lifted = lift();
            if (free) {
                const { above, below } = rooms(trigger);
                up = piece.fit?.(above, below) ?? (piece.panel.getBoundingClientRect().height > below && above > below);
                return stand();
            }
            top = undefined;
        }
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
    /** The panel changed its size: it is put where it goes with the new one. */
    function look() {
        if (piece.open && piece.over && free && piece.trigger && piece.panel)
            flushSync(turn);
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
        // A window that changes could leave an open panel past its side. One that asks for `over` stays whole too, at the other side of its
        // trigger if it has to, and closes when the window leaves its trigger out of sight. One lifted over its box is looked at in every frame
        const resized = () => {
            if (!piece.trigger || !piece.panel || lifted)
                return;
            if (!piece.over || !free)
                return side();
            const { top, bottom } = piece.trigger.getBoundingClientRect();
            if (bottom <= 0 || top >= lowest())
                return close(true, true);
            turn();
        };
        document.addEventListener('pointerdown', outside);
        window.addEventListener('resize', resized);
        // The keyboard of a phone takes room without changing the window
        const seen = piece.over ? window.visualViewport : undefined;
        seen?.addEventListener('resize', resized);
        seen?.addEventListener('scroll', resized);
        return () => {
            seen?.removeEventListener('resize', resized);
            seen?.removeEventListener('scroll', resized);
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
            if (trigger.bottom <= box.top || trigger.top >= Math.min(box.bottom, lowest()))
                return close(true, true);
            turn();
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
        look,
        onescape
    };
}

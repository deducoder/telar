import { getContext, setContext } from 'svelte';
import { escapes, opens } from './over-layer';
import { boxesOf, outOf, raise, scaleOf, settle, wholeIn } from './top-layer';
const HOVER = 500;
const LEAVE = 100;
const LONG_PRESS = 500;
const TOUCH_STAYS = 1500;
export const GAP = 8;
/** What the browser may take to scroll to a control that gets the focus. */
const ARRIVES = 300;
/** Past the time it takes to fade: from then on it is at rest. */
const FADES = 300;
/** A focus this soon after a press comes from it: a field takes the ring of the keyboard from a tap too. */
const FROM_PRESS = 700;
/** What a text over everything keeps from the sides of the window. */
const EDGE = 8;
/** How near its corners the box lets its arrow go: what is round of them and half of what the arrow covers of its edge. */
const CORNER = 14;
const touch = (event) => event.pointerType === 'touch';
const AROUND = Symbol('tooltip');
export const holdTip = (inside) => setContext(AROUND, inside);
/** The `Tooltip` around, if there is one, which knows of `piece` while it lives. */
export function heldBy(piece) {
    const around = getContext(AROUND);
    around?.pieces.add(piece);
    $effect(() => () => void around?.pieces.delete(piece));
    return around;
}
/**
 * Next to its button, on the side where it stays in the window: which side that is, where from the window, and where its arrow goes. A `loose` one, which may say
 * more than a name, leaves by no side.
 */
function place(button, tip, loose) {
    const anchor = button.getBoundingClientRect();
    const { width, height } = tip.getBoundingClientRect();
    const middle = (anchor.left + anchor.right) / 2;
    const side = middle - width / 2 < 0 ? 'start' : middle + width / 2 > window.innerWidth ? 'end' : undefined;
    const by = scaleOf(tip);
    const gap = GAP * by;
    const below = anchor.top - gap - height < 0;
    const beside = side === 'start' ? anchor.left : side === 'end' ? anchor.right - width : middle - width / 2;
    const left = loose ? Math.max(EDGE, Math.min(beside, window.innerWidth - EDGE - width)) : beside;
    const top = below ? anchor.bottom + gap : anchor.top - gap - height;
    // To the middle of its button, from its left side and never on its corners
    const points = Math.max(CORNER, Math.min((middle - left) / by, width / by - CORNER));
    // `over` is the same place as its style writes it once it is over its box
    return { side, below, points, left, top, right: left + width, bottom: top + height, over: { left: left / by, top: top / by } };
}
/** In the same place, but over the box that cuts it, or could once it scrolls. A `loose` one is always over everything. */
function lift(button, tip, loose) {
    const at = place(button, tip, loose);
    const boxes = boxesOf(button);
    const raised = (loose || boxes.scrolls || !wholeIn(at, boxes)) && raise(tip);
    return { ...at, over: raised || loose ? place(button, tip, loose).over : undefined };
}
/** The text that appears next to a button: when it shows and goes, and where. `button` is what it is next to; `IconButton` and `Tooltip` draw it. */
export function createTip(button, { loose = false, can = () => true } = {}) {
    let tip = $state();
    let open = $state(false);
    let side = $state();
    let below = $state(false);
    /** Where its arrow goes, from its left side. */
    let points = $state();
    // Where it is from the window, once it is over a box that holds it and would cut it
    let over = $state();
    let timer;
    let pressed = -Infinity;
    // Out of sight, it waits at a corner of the window: next to its button, at the edge of the page, it would make the page wider
    let rests = $state(true);
    let resting;
    function later(ms, action) {
        clearTimeout(timer);
        timer = setTimeout(action, ms);
    }
    function show() {
        clearTimeout(timer);
        if (!can())
            return;
        clearTimeout(resting);
        rests = false;
        const piece = button();
        if (piece && tip) {
            if (!open)
                settle(tip);
            const at = lift(piece, tip, loose);
            ({ side, below, points } = at);
            if (at.over || !open)
                over = at.over;
        }
        open = true;
    }
    function hide() {
        clearTimeout(timer);
        // Over a layer that is leaving, which draws nothing in it again from its state: the tip is told here to leave too
        if (tip && over && button()?.closest('[inert]'))
            Object.assign(tip.style, { opacity: '0', visibility: 'hidden', transition: '', pointerEvents: 'none' });
        open = false;
        clearTimeout(resting);
        resting = setTimeout(() => (rests = true), FADES);
    }
    $effect(() => {
        const piece = button();
        if (!open || !piece)
            return;
        // The layer that holds it hears the same key, before or after: it closes only the tooltip
        const onkey = (event) => {
            if (event.key !== 'Escape')
                return;
            escapes(event, piece);
            hide();
        };
        const closed = opens({ piece, close: hide, pressed: false });
        document.addEventListener('keydown', onkey);
        return () => {
            closed();
            document.removeEventListener('keydown', onkey);
        };
    });
    // Over its box, it does not move with its button: it is looked at in every frame while it is open, and goes when its button does. One
    // shown by the focus as its layer arrives was placed before the layer was, so it is looked at too until a box cuts it
    $effect(() => {
        if (!open)
            return;
        // The browser may still be bringing into sight the control that the keyboard reached
        const shown = performance.now();
        let arrived = false;
        let frame = requestAnimationFrame(function look() {
            const piece = button();
            if (!tip)
                return;
            if (!piece || !can())
                return hide();
            if (over) {
                const out = outOf(piece.getBoundingClientRect(), boxesOf(piece));
                arrived ||= !out;
                if (piece.closest('[inert]') || (out && (arrived || performance.now() - shown > ARRIVES)))
                    return hide();
            }
            const was = over;
            const at = was ? place(piece, tip, loose) : lift(piece, tip, loose);
            // The side and the arrow go with the box, which may have no room left where it was
            ({ side, below, points } = at);
            if (at.over && (at.over.left !== was?.left || at.over.top !== was?.top))
                over = at.over;
            frame = requestAnimationFrame(look);
        });
        return () => cancelAnimationFrame(frame);
    });
    $effect(() => () => {
        clearTimeout(timer);
        clearTimeout(resting);
    });
    const release = (event) => {
        pressed = performance.now();
        if (touch(event))
            open ? later(TOUCH_STAYS, hide) : clearTimeout(timer);
    };
    return {
        get open() {
            return open;
        },
        get rests() {
            return rests;
        },
        get side() {
            return side;
        },
        get below() {
            return below;
        },
        get points() {
            return points;
        },
        get over() {
            return over;
        },
        /** Goes on the element of the text. */
        attach(element) {
            tip = element;
            return () => (tip = undefined);
        },
        /** What its button hears, from itself or from what is around it. */
        enter: (event) => {
            if (!touch(event))
                later(HOVER, show);
        },
        leave: (event) => {
            if (!touch(event))
                later(LEAVE, hide);
        },
        down: (event, own = true) => {
            pressed = performance.now();
            // A link that leaves the app, held where `HoldMenu` is: its answer is that menu
            if (own && touch(event) && !event.target.closest('.is-held'))
                later(LONG_PRESS, show);
        },
        release,
        /** The focus of `control`: only the one of the keyboard shows it. */
        focus: (control) => {
            if (loose && performance.now() - pressed < FROM_PRESS)
                return;
            try {
                if (!control.matches(':focus-visible'))
                    return;
            }
            catch {
                /* the environment has no :focus-visible: treat the focus as the keyboard's */
            }
            show();
        },
        hide,
        /** The pointer went from the button to the text: it stays to be read. */
        stay: () => clearTimeout(timer),
        go: () => later(LEAVE, hide)
    };
}

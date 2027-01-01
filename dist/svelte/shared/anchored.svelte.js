import { flushSync, tick } from 'svelte';
import { around, floor, opensUp, otherRoom, rise, roomNow, view, viewFor } from './floor';
import { easing, milliseconds, token } from './motion';
import { opens } from './over-layer';
import { boxesOf, clips, covered, outOf, raise, scaleOf, settle, wholeIn } from './top-layer';
// The margin of the screen a panel never crosses, and how far it sits from what opens it
export const EDGE = 16;
export const GAP = 8;
// How near its corners a panel with an arrow lets it go. A button of 44 at an edge of the panel has its middle here
const CORNER = 22;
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
        const style = getComputedStyle(one);
        if (style.position === 'fixed' || style.overflowX !== 'visible' || style.overflowY !== 'visible' || clips(style))
            return true;
    }
    return false;
}
/** Whether what holds a piece moves it in the page while the page scrolls: a layer that stays in the window, or a bar that stops at its edge. */
function stays(piece) {
    for (let one = piece; one && one !== document.documentElement; one = one.parentElement)
        if (/fixed|sticky/.test(getComputedStyle(one).position))
            return true;
    return false;
}
/** Whether a person cannot scroll the page, as under a layer of the product: what the root says rules it, and without it what the body says. */
function locked() {
    const root = getComputedStyle(document.documentElement).overflowY;
    return /hidden|clip/.test(root === 'visible' ? getComputedStyle(document.body).overflowY : root);
}
/** With less room than this under what opens it, where the page ends, a panel that scrolls inside goes over it, and it is never made shorter while the window has room: two options and a half. */
const FEW = 120;
/** For how many frames the page is where it was once it is still. */
const QUIET = 6;
/** What stays between the option with the focus and the edge of a panel that scrolls to it. */
const SPACE = 8;
/** How long a window takes to be still after it changes: a keyboard that arrives moves what is seen too. */
const STILL = 300;
/** How much, in px, the width of what opens a `steady` panel changes before the panel is placed anew: the last of its way back from a press is less than half of one. */
const GROWS = 0.01;
/** Where the page ends in the window. Safari shortens `innerHeight` with its keyboard and scrolls the view over the page, which keeps its size. */
const lowest = () => Math.max(window.innerHeight, document.documentElement.clientHeight, view().end);
// How far, in px, a scroll goes before it counts: a finger that rests on the page moves it 1 or 2
const LEAST = 4;
// How long after the last sign of a scroll the next one is another gesture: the page goes on a while after the finger or the wheel
const REST = 300;
const KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
/** The ones that also scroll with Control or Alt. The others are then a shortcut, as to change the tab or to go back. */
const TOGETHER = new Set(['ArrowUp', 'ArrowDown', 'Home', 'End']);
/** What takes those keys for itself, without scrolling the page. */
const TAKES = 'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="combobox"],[role="listbox"],[role="menu"],[role="radiogroup"],[role="slider"],[role="spinbutton"],[role="tablist"]';
/** How far, in px, a person has to scroll while the page is on a trip: a trackpad still sends 1 or 2 at rest, and a finger that rests moves as little. */
const PUSH = 12;
let trip;
/** Takes the page to `top`. There is only one page: another trip under way ends where it is. With no `time` it is at once. */
function travel(top, time, ease) {
    trip?.halt();
    const from = window.scrollY;
    let at = from;
    let start;
    let there = false;
    let frame = 0;
    const go = (to) => {
        window.scrollTo({ top: to, behavior: 'instant' });
        at = window.scrollY;
    };
    const one = {
        from,
        top,
        pushed: 0,
        finish() {
            go(top);
            there = true;
        },
        halt() {
            cancelAnimationFrame(frame);
            if (trip === one)
                trip = undefined;
        }
    };
    function step(now) {
        // It ends one frame after it arrives, when its last scroll has been told. If something else moved the page, the page is no longer its own
        if (there || (!one.pushed && Math.abs(window.scrollY - at) > 2))
            return one.halt();
        start ??= now;
        if (now - start >= time)
            one.finish();
        else
            go(from + (top - from) * ease((now - start) / time));
        frame = requestAnimationFrame(step);
    }
    trip = one;
    if (!time)
        one.finish();
    frame = requestAnimationFrame(step);
    return one;
}
/** How far something is scrolled. The page of an iPhone goes past its ends and comes back: that is no scroll. */
function placeOf(one) {
    if (!(one instanceof Element))
        return [0, view().start];
    const top = one === document.scrollingElement ? Math.max(0, Math.min(one.scrollTop, one.scrollHeight - one.clientHeight)) : one.scrollTop;
    return [one.scrollLeft, top];
}
/** Whether `target` is in a box of `piece` that scrolls and keeps to itself what scrolls over it, also at its end: nothing around it moves. */
function keeps(piece, target) {
    if (!piece.contains(target))
        return false;
    for (let one = target; one && one !== piece; one = one.parentElement) {
        const { overflowY, overscrollBehaviorY } = getComputedStyle(one);
        if (/auto|scroll/.test(overflowY) && one.scrollHeight > one.clientHeight && overscrollBehaviorY !== 'auto')
            return true;
    }
    return false;
}
/**
 * Calls `onscroll` once for each time a person scrolls what holds `piece`: with a finger, the wheel, the keys or the bar at the side. What the
 * browser or a script scrolls on its own is not one, as to show a field or for a keyboard, and neither is what scrolls inside the piece or a
 * page made bigger with two fingers. What it returns stops it.
 *
 * With `onstart` it is for a panel that a move of the page could take to its other side. It is called from the first px, before `onscroll`. What
 * a box of the panel keeps to itself is then no sign, Page Up and Page Down are one also in a field or a menu, which leave them to the page, and
 * what is seen of the page over the keyboard of a phone counts as the page. While the page is on a trip of its own, where it is says nothing of the
 * person: how far the finger or the wheel goes up or down does.
 */
export function onPersonScroll(piece, onscroll, onstart) {
    // Where everything was the last time it was looked at. The page may already have moved when the first sign of a gesture arrives
    const places = new Map();
    for (let one = piece.parentElement; one; one = one.parentElement)
        places.set(one, placeOf(one));
    const seen = onstart && window.visualViewport;
    if (seen)
        places.set(seen, placeOf(seen));
    // Where it was when the gesture started, while there is one
    let from;
    let held = false;
    let moved = false;
    let told = false;
    let last = 0;
    // While the page has not drawn what the last sign did. A slow one takes longer than `REST`: its scroll is told late, and is of the same gesture
    let drawing = 0;
    // Where the finger was put
    let put = 0;
    /** While the page is on a trip, what the person has done so far to scroll it. */
    function push(by) {
        if (told || Math.abs((trip.pushed = by)) < PUSH)
            return;
        told = true;
        onscroll();
    }
    const rests = () => !held && !drawing && performance.now() - last > REST;
    /** The gesture is going on: it rests from when the page has drawn it. */
    function goes() {
        last = performance.now();
        cancelAnimationFrame(drawing);
        drawing = requestAnimationFrame(() => {
            drawing = requestAnimationFrame(() => {
                drawing = 0;
                last = performance.now();
            });
        });
    }
    function begin() {
        from = new Map(places);
        moved = told = false;
    }
    const stop = () => (from = undefined);
    /** A sign that the person is scrolling. */
    function sign() {
        if (!from || rests())
            begin();
        goes();
    }
    /** The finger or the button of the mouse is up: the page goes on only if it was already moving. */
    function up() {
        held = false;
        if (!moved)
            stop();
    }
    function wheel(event) {
        // With Control it makes the page bigger
        if (event.ctrlKey || (onstart && keeps(piece, event.target)))
            return;
        // In lines, or in pages, as the wheel of a mouse in some browsers
        if (onstart && trip)
            push(trip.pushed + event.deltaY * [1, 16, window.innerHeight][event.deltaMode]);
        else
            sign();
    }
    function key(event) {
        const at = event.target;
        if (!KEYS.has(event.key) || ((event.ctrlKey || event.altKey) && !TOGETHER.has(event.key)) || (at.closest?.(TAKES) && !(onstart && event.key.startsWith('Page'))) || (event.key === ' ' && at.closest?.('button,a,summary,[role="switch"]')))
            return;
        if (!onstart || !trip)
            sign();
        else if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
            push(PUSH);
    }
    function touch(event) {
        held = event.touches.length === 1 && !(onstart && keeps(piece, event.target));
        put = event.touches[0]?.clientY ?? 0;
        stop();
    }
    function drag(event) {
        if (!held)
            return;
        if (onstart && trip)
            push(event.touches[0].clientY - put);
        else
            sign();
    }
    function mouse() {
        held = true;
        begin();
    }
    /** The bar at the side may keep to itself that the button is up. */
    function over(event) {
        if (held && !event.buttons)
            up();
    }
    /** The browser brings into sight what takes the focus. */
    function focus(event) {
        if (piece.contains(event.target))
            stop();
    }
    function scroll(event) {
        const one = event.target === document ? document.scrollingElement : event.target;
        if (!one || !places.has(one))
            return;
        const now = placeOf(one);
        places.set(one, now);
        if (onstart && trip)
            return stop();
        const was = from?.get(one);
        if (!was || rests())
            return;
        goes();
        moved = true;
        onstart?.();
        if (told || Math.max(Math.abs(now[0] - was[0]), Math.abs(now[1] - was[1])) < LEAST)
            return;
        told = true;
        onscroll();
    }
    const ends = new AbortController();
    const on = { capture: true, passive: true, signal: ends.signal };
    window.addEventListener('wheel', wheel, on);
    window.addEventListener('keydown', key, on);
    window.addEventListener('touchstart', touch, on);
    window.addEventListener('touchmove', drag, on);
    window.addEventListener('touchend', up, on);
    window.addEventListener('touchcancel', up, on);
    window.addEventListener('mousedown', mouse, on);
    window.addEventListener('mousemove', over, on);
    window.addEventListener('mouseup', up, on);
    window.addEventListener('focusin', focus, on);
    window.addEventListener('scroll', scroll, on);
    seen?.addEventListener('scroll', scroll, on);
    return () => {
        ends.abort();
        cancelAnimationFrame(drawing);
    };
}
/** Where `trigger` starts and ends without its press, which makes it smaller from its middle for a moment. `by` is the zoom of the app. */
function atRest(trigger, by) {
    const { top, bottom } = trigger.getBoundingClientRect();
    const [middle, half] = [(top + bottom) / 2, (trigger.offsetHeight * by) / 2];
    return { top: middle - half, bottom: middle + half };
}
/** The height of the window where a finger or a mouse is pressing `trigger`. A key, or a click of a script, has none. */
function pressOn(trigger) {
    const press = window.event;
    return press instanceof MouseEvent && press.detail > 0 && trigger?.contains(press.target) ? press.clientY : undefined;
}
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
    // Whether nothing but the window cuts a panel that asks for `over`: false in a box when the browser has no top layer to lift it to, and
    // for one of `cut` that nothing cuts. There it opens as one that does not ask, and its box scrolls to it
    let free = false;
    // Where the arrow of a panel with `align` goes, from the left of the panel: `null` when the panel is over its trigger
    let points = $state();
    // One that is `steady` and lifted from boxes that do not scroll is placed in the page, which moves it with its trigger: then `top` and
    // `left` are from the page
    let paged = $state(false);
    // Where the trigger of one that is not `steady` was, and the room it had, when a person started to scroll
    let started;
    // What a `steady` one chose: how far it is from its trigger, how wide the trigger was, and the room it had
    let chosen;
    // Whether a panel of `cut` fitted at neither side in the page, and the trip that the page makes to show it
    let brought = false;
    let mine;
    // What is seen, whether its trigger was pressed to open it, in this same turn, and the height of the window where it was
    let seenFor = viewFor();
    let pressed = false;
    let at;
    /** `still` gives the focus back without bringing what opened it into view. */
    function close(returnFocus = true, still = false) {
        // Before the product knows: it may scroll the page itself
        mine?.halt();
        piece.open = false;
        if (returnFocus)
            tick().then(() => piece.trigger?.focus({ preventScroll: still }));
    }
    /** A person who scrolls goes on to something else. What had the focus in the panel gives it back to what opened it, and a focus that is anywhere else stays there. */
    function scrolled() {
        const at = document.activeElement;
        close(!at || at.contains(piece.wrap) || piece.panel.contains(at), true);
    }
    /** Whether a person has started to scroll and has not gone far enough to close the panel: until then it keeps its side. */
    function starting() {
        if (!started)
            return false;
        const same = Math.abs(piece.trigger.getBoundingClientRect().top - started.top) < LEAST && !otherRoom(started.room, roomNow(started.room.bars));
        if (!same)
            started = undefined;
        return same;
    }
    /** What closes the panel is the person: the product may keep it open. */
    const asked = (by) => piece.beforeclose?.(by) !== false;
    /** Takes the panel to the top layer of the browser, over every other one, without moving it in the document: the focus, the keys and the theme are those of its place. */
    function lift() {
        const wrap = piece.panel.parentElement;
        const box = boxed(piece.wrap);
        free = !box || !!wrap.showPopover;
        if (!box || !free) {
            settle(wrap);
            return false;
        }
        return raise(wrap);
    }
    /** How many px of the window each px of the panel is. It changes when it is lifted: a `scale` of its box stays there, and a zoom does not. */
    const scale = () => scaleOf(piece.panel.parentElement);
    /** Where a panel of `cut` goes in the page: at the edges of what holds it, from the window. */
    function natural() {
        const { width, height } = piece.panel.getBoundingClientRect();
        const wrap = piece.wrap.getBoundingClientRect();
        const left = piece.center ? (wrap.left + wrap.right - width) / 2 : fitsAtRight(piece.trigger.getBoundingClientRect(), width) ? wrap.right - width : EDGE;
        const gap = GAP * scale();
        const top = up ? wrap.top - gap - height : wrap.bottom + gap;
        return { left, top, right: left + width, bottom: top + height };
    }
    /** The window for a panel of `cut`: all of it, as it has in the page, without the room that others leave at its edges. */
    function pane() {
        const { start, end } = rooms(piece.trigger.getBoundingClientRect());
        return { left: 0, top: start, right: document.documentElement.clientWidth, bottom: end };
    }
    /** Leaves a panel of `cut` its whole height, or the one of the window with its margins when it is taller: then it scrolls inside. Says which. */
    function trim(window) {
        const panel = piece.panel;
        const by = scale();
        const was = panel.classList.contains('is-tall');
        // What scrolls inside is counted in whole px: one more keeps a panel that is just as tall as the window from changing in every frame
        const whole = was ? panel.scrollHeight + panel.offsetHeight - panel.clientHeight + 1 : panel.getBoundingClientRect().height / by;
        const room = (window.bottom - window.top - 2 * EDGE) / by;
        const tall = whole > room;
        const most = tall ? `${room}px` : '';
        if (panel.style.maxHeight !== most) {
            panel.classList.toggle('is-tall', tall);
            panel.style.maxHeight = most;
            // The option that has the focus stays in sight
            if (tall && document.activeElement !== panel && panel.contains(document.activeElement))
                document.activeElement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        }
        return tall;
    }
    /** Gives a panel of `cut` all its height. */
    function full() {
        piece.panel.classList.remove('is-tall');
        piece.panel.style.maxHeight = '';
        return piece.panel.getBoundingClientRect().height;
    }
    /** Leaves a panel of `cut` this much room, up to the middle of an option: it shows that there are more, and it scrolls inside. */
    function shorten(room) {
        const panel = piece.panel;
        const by = scale();
        const { top } = panel.getBoundingClientRect();
        const middles = [...panel.querySelectorAll(':scope>:is(a,button)')].map((one) => one.getBoundingClientRect()).map((one) => one.top - top + Math.min(one.height, 44 * by) / 2);
        panel.style.maxHeight = `${(middles.findLast((one) => one <= room) ?? middles[0] ?? room) / by}px`;
        panel.classList.add('is-tall');
        // The option that has the focus stays in sight, and only the panel scrolls for it
        const focused = document.activeElement;
        if (!focused || focused === panel || !panel.contains(focused))
            return;
        const [at, seen] = [focused.getBoundingClientRect(), panel.getBoundingClientRect()];
        if (at.bottom > seen.bottom)
            panel.scrollTop += (at.bottom - seen.bottom) / by + SPACE;
        else if (at.top < seen.top)
            panel.scrollTop -= (seen.top - at.top) / by + SPACE;
    }
    /** How far the page can still go down to its end, without the panel, which would make it longer. */
    function toEnd() {
        const wrap = piece.panel.parentElement;
        const page = document.scrollingElement;
        wrap.style.position = 'fixed';
        const left = page.scrollHeight - page.clientHeight - page.scrollTop;
        wrap.style.position = '';
        return left;
    }
    /**
     * A panel of `cut` in the page that is whole neither under nor over its trigger goes under it, and the page goes up only as far as the
     * panel needs, with its trigger always in sight. With less room than that it scrolls inside. The page does not come back when it closes.
     * Without `moves` the page stays where it is, and the panel takes the room there. A box that scrolls nothing and does not cut it, as the wrapper of an app, goes with the page: only its ends count.
     */
    function bring(height, moves = true) {
        mine?.halt();
        brought = false;
        const box = boxesOf(piece.wrap);
        if (box.scrolls || !wholeIn(natural(), box) || piece.wrap.closest('[aria-modal="true"],dialog'))
            return;
        const gap = GAP * scale();
        const fits = () => {
            const { top, bottom } = atRest(piece.trigger, scale());
            return { under: height <= Math.min(floor(bottom), box.bottom) - bottom - gap, over: height <= top - gap - Math.max(0, box.top) };
        };
        const { under, over } = fits();
        if (under || over) {
            if (up ? !over : !under)
                up = over;
            return;
        }
        brought = true;
        const left = toEnd();
        const trigger = atRest(piece.trigger, scale());
        const end = floor(trigger.bottom) - EDGE;
        const most = rise(piece.trigger, gap);
        // A bar that stays in the window does not go up with the page, and a page that nobody can scroll would stay where it is taken
        let by = !moves || stays(piece.wrap) || locked() ? 0 : Math.max(0, Math.min(trigger.bottom + gap + height - end, most, left));
        const below = Math.min(end + by, box.bottom) - trigger.bottom - gap;
        // The bars that are there now are looked for only where it could go over its trigger
        const above = below < FEW ? Math.min(rise(piece.trigger, gap, true) - EDGE, trigger.top - gap - box.top) : 0;
        up = above > below;
        if (up)
            by = 0;
        const room = up ? above : below;
        // With so little room it takes what the bars and the margins leave out, up to the edge of the window: less than that is no menu to use
        if (height > room + 0.5)
            shorten(Math.max(room, Math.min(FEW, up ? trigger.top - gap : window.innerHeight - trigger.bottom - gap + by)));
        if (by < 1)
            return;
        const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        // Safari leaves out the part of a px
        mine = travel(Math.round(window.scrollY + by), calm ? 0 : milliseconds(token(piece.panel, '--motion-slide')), easing(token(piece.panel, '--ease-slide')));
    }
    /**
     * The page is still. If it left the panel cut by the window, as when it did not end where it was taken, the panel takes the room there is. A
     * page that snaps to its own places can go past the trigger: it goes back to where it was, which is one of them.
     */
    function mend() {
        const at = piece.panel.getBoundingClientRect();
        if (starting() || (at.top >= -0.5 && at.bottom <= window.innerHeight + 0.5))
            return;
        const seen = () => {
            const { top, bottom } = piece.trigger.getBoundingClientRect();
            return top >= 0 && bottom <= window.innerHeight;
        };
        if (!seen() && mine && /[xy]|block|inline|both/.test(getComputedStyle(document.documentElement).scrollSnapType))
            window.scrollTo({ top: mine.from, behavior: 'instant' });
        mine = undefined;
        if (seen())
            bring(full(), false);
    }
    /** Gives a panel of `cut` back to the page: in its box, with all its height. */
    function release() {
        full();
        settle(piece.panel.parentElement);
        top = undefined;
    }
    /** A panel of `cut` over its box: in the place it has in the page, at the other side when it is whole only there, and moved into the window when it is at neither. */
    function hold() {
        const window = pane();
        const margin = trim(window) ? EDGE : GAP;
        // Only the height chooses the side: a width that does not fit is the same at both
        const fits = () => wholeIn({ ...natural(), left: 0, right: 0 }, window);
        if (!starting() && !fits()) {
            up = !up;
            if (!fits())
                up = !up;
        }
        const place = natural();
        const [width, height] = [place.right - place.left, place.bottom - place.top];
        const within = (from, size, start, end, margin) => from >= start && from + size <= end ? from : Math.max(start + margin, Math.min(from, end - margin - size));
        const by = scale();
        left = within(place.left, width, window.left, window.right, EDGE) / by;
        top = near(piece.trigger.getBoundingClientRect(), height, within(place.top, height, window.top, window.bottom, margin)) / by;
    }
    /** Lifts a panel of `cut` over its box when the box cuts it, or could once it scrolls. */
    function liftCut() {
        const boxes = boxesOf(piece.wrap);
        const place = natural();
        const inBox = wholeIn(place, boxes);
        const whole = inBox && wholeIn(place, pane());
        if ((inBox && !boxes.scrolls) || !raise(piece.panel.parentElement))
            return false;
        // Whole where the page puts it, it stays there; cut, it opens as in the page: under its button if it fits
        if (!whole)
            up = false;
        free = lifted = true;
        hold();
        return true;
    }
    /** Where the window starts and ends for the panel, and the room at each side of what opens it: its gap to it and to the edge are left out. A bar of the page under an open layer takes nothing. */
    function rooms(trigger) {
        const seen = seenFor(trigger, pressed || document.activeElement === piece.trigger, at);
        const { start } = seen;
        const end = piece.wrap.closest('[aria-modal="true"],dialog') ? seen.end : floor(trigger.bottom, seen.end);
        const gap = GAP * scale();
        return { above: trigger.top - start - GAP - gap, below: end - trigger.bottom - GAP - gap, start, end };
    }
    /** Where a panel with `align` starts, from the window: whole between its margins. Its arrow goes to the middle of its trigger or, when the trigger is the wider one, to the middle of what they share. */
    function aligned(trigger, width, over = false) {
        const { left, right } = trigger;
        const wanted = piece.align === 'start' ? left : piece.align === 'center' ? (left + right - width) / 2 : right - width;
        const from = Math.max(EDGE, Math.min(wanted, document.documentElement.clientWidth - EDGE - width));
        const middle = trigger.width > width ? (Math.max(left, from) + Math.min(right, from + width)) / 2 : (left + right) / 2;
        const by = scale();
        points = over ? null : Math.max(CORNER, Math.min((middle - from) / by, width / by - CORNER));
        return from;
    }
    /** Writes a place of the window for a `steady` one. While it follows, only when it is another: the page that scrolls moves it on its own. */
    function put(x, y, least = 0) {
        const by = scale();
        const from = lifted ? (paged ? { left: -window.scrollX, top: -window.scrollY } : { left: 0, top: 0 }) : piece.wrap.getBoundingClientRect();
        const [across, down] = [(x - from.left) / by, (y - from.top) / by];
        if (left === undefined || Math.abs(left - across) > least)
            left = across;
        if (top === undefined || Math.abs(top - down) > least)
            top = down;
    }
    /** A `steady` one chooses its side, its size and its place next to its trigger, for the room there is now. */
    function choose(first = false) {
        const trigger = piece.trigger.getBoundingClientRect();
        const { above, below } = rooms(trigger);
        up = piece.fit(above / scale(), below / scale(), first ? undefined : up);
        paged = lifted && !boxesOf(piece.wrap).scrolls && !stays(piece.wrap);
        const { width, height } = piece.panel.getBoundingClientRect();
        const { y, over } = beside(trigger, height);
        const x = aligned(trigger, width, over);
        const room = roomNow(first ? undefined : chosen?.room.bars);
        const until = chosen && !first && !otherRoom(chosen.room, room) ? chosen.until : first ? 0 : performance.now() + STILL;
        chosen = { room, down: y - (up ? trigger.top : trigger.bottom), along: x - trigger.left, width: trigger.width, until };
        put(x, y);
    }
    /** A `steady` one goes with its trigger: a scroll changes neither its side nor its size. */
    function follow() {
        if (!chosen || otherRoom(chosen.room, roomNow(chosen.room.bars)) || performance.now() < chosen.until)
            return choose();
        const trigger = piece.trigger.getBoundingClientRect();
        if (Math.abs(trigger.width - chosen.width) > GROWS)
            return choose();
        put(trigger.left + chosen.along, (up ? trigger.top : trigger.bottom) + chosen.down, 0.1);
    }
    /** The place of a panel this tall, never away from its trigger, whatever the browser says of the window: at most on one side of it or the other. */
    const near = (trigger, height, y) => Math.max(trigger.top - GAP * scale() - height, Math.min(trigger.bottom + GAP * scale(), y));
    /** Where a panel this tall goes in the window at its side. With room at neither side it goes over part of its trigger, only as far as it needs to be whole. */
    function beside(trigger, height) {
        const gap = GAP * scale();
        const next = up ? trigger.top - gap - height : trigger.bottom + gap;
        const { start, end } = rooms(trigger);
        const whole = Math.max(start + GAP, Math.min(next, end - GAP - height));
        // A `steady` one stays in sight with what it holds, also while a keyboard covers what opened it
        const y = piece.steady ? whole : near(trigger, height, whole);
        return { y, over: Math.abs(y - next) > 1 };
    }
    /** Next to what opens it, in its column. With room at neither side it goes over part of it, only as far as it needs to be whole in the window. */
    function stand() {
        const trigger = piece.trigger.getBoundingClientRect();
        const { width, height } = piece.panel.getBoundingClientRect();
        const by = scale();
        const { y: from, over } = beside(trigger, height);
        if (!lifted) {
            top = (from - piece.wrap.getBoundingClientRect().top) / by;
            return side(over);
        }
        top = from / by;
        if (piece.align)
            return void (left = aligned(trigger, width, over) / by);
        const right = document.documentElement.clientWidth - EDGE;
        left = Math.max(EDGE, Math.min(piece.start && trigger.left + width <= right ? trigger.left : trigger.right - width, right - width)) / by;
    }
    /** An open panel changes sides only when it is no longer whole at its own and it is at the other. */
    function turn() {
        if (piece.steady)
            return choose();
        if (piece.over === 'cut')
            return hold();
        if (starting())
            return stand();
        const { above, below } = rooms(piece.trigger.getBoundingClientRect());
        if (piece.fit) {
            up = piece.fit(above / scale(), below / scale(), up);
            return stand();
        }
        const { height } = piece.panel.getBoundingClientRect();
        if (height > (up ? above : below) && height <= (up ? below : above))
            up = !up;
        stand();
    }
    function place() {
        seenFor = viewFor();
        const trigger = piece.trigger.getBoundingClientRect();
        if (piece.over === true) {
            lifted = lift();
            if (free && piece.steady)
                return choose(true);
            if (free) {
                const { above, below } = rooms(trigger);
                up = piece.fit?.(above / scale(), below / scale()) ?? (piece.panel.getBoundingClientRect().height > below && above > below);
                return stand();
            }
            top = undefined;
        }
        if (piece.over === 'cut') {
            release();
            piece.panel.scrollTop = 0;
            free = lifted = brought = false;
        }
        const { height } = piece.panel.getBoundingClientRect();
        const [gap, box] = [GAP * scale(), around(piece.wrap)];
        up = opensUp(trigger, height, gap, box) || (piece.side === 'top' && height <= trigger.top - gap - box.top);
        if (piece.over === 'cut') {
            if (liftCut())
                return;
            bring(height);
        }
        side();
    }
    /** Where it starts, so it stays inside the screen. */
    function side(over = false) {
        const trigger = piece.trigger.getBoundingClientRect();
        const size = piece.panel.getBoundingClientRect();
        const room = around(piece.wrap);
        const from = piece.wrap.getBoundingClientRect().left;
        if (piece.align)
            left = (aligned(trigger, size.width, over) - from) / scale();
        else if (piece.start && trigger.left + size.width <= room.right - EDGE)
            left = (trigger.left - from) / scale();
        else
            left = !piece.center && !fitsAtRight(trigger, size.width) ? (EDGE - from) / scale() : undefined;
    }
    function toggle() {
        if (piece.open)
            return close(false);
        // Tapped before the panel is in the page: it opens as the product opens it, placed once it is there
        if (!piece.panel)
            return void (piece.open = true);
        pressed = true;
        at = pressOn(piece.trigger);
        placeClosed(piece.panel.parentElement, () => {
            place();
            flushSync();
        });
        pressed = false;
        at = undefined;
        piece.open = shown = true;
    }
    /** The panel changed its size: it is put where it goes with the new one. */
    function look() {
        if (piece.open && piece.over && free && piece.trigger && piece.panel)
            flushSync(turn);
    }
    /** A closed one that was lifted goes back to its box, once it is not seen: a place in the page would make the page longer. */
    function rest() {
        if (piece.open || !lifted || !piece.panel)
            return;
        placeClosed(piece.panel.parentElement, () => {
            settle(piece.panel.parentElement);
            lifted = paged = false;
            left = top = undefined;
            flushSync();
        });
    }
    // Escape with the panel open, from its trigger or from inside it, closes only the panel: the layer under it never hears it.
    function onescape(event) {
        if (event.key !== 'Escape' || !piece.open)
            return;
        event.preventDefault();
        event.stopPropagation();
        if (asked('escape'))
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
        if (!piece.steady || piece.open || shown || !lifted || !piece.panel)
            return;
        let here = true;
        const leaving = piece.panel.parentElement.getAnimations?.() ?? [];
        void Promise.allSettled(leaving.map((one) => one.finished)).then(() => here && rest());
        return () => (here = false);
    });
    // The layer that holds it closes it before itself
    $effect(() => {
        if (piece.open && piece.wrap)
            return opens({ piece: piece.wrap, close: () => asked('escape') && close(), pressed: true });
    });
    // One that is `steady` answers to a scroll on its own. Before what looks at a window that changes, so a view that moves never takes the panel to its other side
    $effect(() => {
        if (!piece.open || !piece.wrap || piece.steady)
            return;
        const stop = onPersonScroll(piece.wrap, scrolled, () => {
            started ??= piece.trigger && { top: piece.trigger.getBoundingClientRect().top, room: roomNow() };
        });
        return () => {
            stop();
            started = undefined;
            // Closed by the product on its way
            mine?.halt();
        };
    });
    $effect(() => {
        if (!piece.open)
            return;
        // Where the finger that is down out of a `steady` one was put
        let finger;
        const lifts = () => {
            const event = finger;
            finger = undefined;
            if (event)
                press(event);
        };
        const outside = (event) => {
            if (!piece.steady || event.pointerType !== 'touch')
                return press(event);
            finger = event.isPrimary ? event : undefined;
        };
        const scrolls = () => (finger = undefined);
        const press = (event) => {
            // The name of a field is one more place of its button, which closes the panel with the click that follows
            const names = piece.trigger?.labels ?? [];
            if ([...names].some((name) => name.contains(event.target)))
                return;
            // A page that moved between the press and its end would take what is pressed from under it
            if (!piece.wrap?.contains(event.target) && asked('outside'))
                close(true, true);
        };
        // A window that changes could leave an open panel past its side. One that asks for `over` stays whole too, at the other side of its
        // trigger if it has to, and closes when the window leaves its trigger out of sight. One lifted over its box is looked at in every frame
        const resized = () => {
            if (!piece.trigger || !piece.panel || lifted || (piece.steady && free))
                return;
            const { top, bottom } = piece.trigger.getBoundingClientRect();
            if ((piece.over === 'cut' || free) && (bottom <= 0 || top >= lowest()))
                return close(true, true);
            if (piece.over === 'cut')
                bring(full());
            if (!piece.over || !free)
                return side();
            turn();
        };
        document.addEventListener('pointerdown', outside);
        document.addEventListener('pointerup', lifts);
        document.addEventListener('pointercancel', scrolls);
        window.addEventListener('resize', resized);
        // The keyboard of a phone takes room without changing the window
        const seen = piece.over === true ? window.visualViewport : undefined;
        seen?.addEventListener('resize', resized);
        seen?.addEventListener('scroll', resized);
        return () => {
            seen?.removeEventListener('resize', resized);
            seen?.removeEventListener('scroll', resized);
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('pointerup', lifts);
            document.removeEventListener('pointercancel', scrolls);
            window.removeEventListener('resize', resized);
        };
    });
    // Over its box, the panel does not move with what opens it, which goes away with a scroll, a sheet that is dragged or a keyboard
    // that leaves: it is looked at in every frame while the panel is open. One of `cut` that is still in its box is looked at too: a window
    // that changes, or a box that does, can come to cut it. A `steady` one is looked at wherever it is: it goes with its trigger, and with its room
    $effect(() => {
        if (!piece.open || (!lifted && piece.over !== 'cut' && !piece.steady))
            return;
        let gone = false;
        let was;
        // Where the page was in the last frame, and for how many it has been there
        let page = NaN;
        let quiet = 0;
        let frame = requestAnimationFrame(function look() {
            frame = requestAnimationFrame(look);
            if (!piece.trigger || !piece.panel)
                return;
            if (piece.steady && !free)
                return;
            if (!lifted && !piece.steady) {
                if (piece.wrap.closest('[inert]') || liftCut())
                    return;
                const at = window.scrollY;
                quiet = at === page && !(mine && mine === trip) ? quiet + 1 : 0;
                page = at;
                if (quiet === QUIET)
                    mend();
                return;
            }
            // The layer that holds it is leaving. Nothing in it is drawn again from its state, so the panel is told here to leave too
            if (lifted && piece.wrap.closest('[inert]')) {
                cancelAnimationFrame(frame);
                piece.panel.parentElement.classList.add('is-closed');
                return close(false);
            }
            const trigger = piece.trigger.getBoundingClientRect();
            const box = boxesOf(piece.wrap);
            // Without what opens it in sight, it would be next to nothing
            if (outOf(trigger, { ...box, top: Math.max(box.top, 0), bottom: Math.min(box.bottom, lowest()) })) {
                // A sheet holds its body out of the window for one frame when one of its fields is tapped. A panel with fields waits for the next one
                if (!piece.align || gone || !stays(piece.wrap) || (trigger.bottom > 0 && trigger.top < lowest()))
                    return close(true, true);
                gone = true;
                return;
            }
            gone = false;
            if (piece.steady) {
                const moved = was && (Math.abs(was.top - trigger.top) > 0.1 || Math.abs(was.left - trigger.left) > 0.1);
                was = trigger;
                if (moved && covered(piece.trigger, piece.panel.parentElement))
                    return close(true, true);
                return follow();
            }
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
        /** Over the box that holds it: `top` and `left` are from the window. */
        get lifted() {
            return lifted;
        },
        /** Lifted, and placed in the page: `top` and `left` are from its start, and the page moves it. */
        get paged() {
            return paged;
        },
        /** Where the arrow of a panel with `align` goes, from the left of the panel: `null` while the panel covers its trigger, and nothing before it is placed. */
        get points() {
            return points;
        },
        /** It fitted at neither side in the page, which goes to show it: the focus must not take the page anywhere. */
        get brought() {
            return brought;
        },
        /** The page is at once where it was going to show it. */
        arrive: () => trip === mine && mine?.finish(),
        close,
        toggle,
        look,
        onescape
    };
}

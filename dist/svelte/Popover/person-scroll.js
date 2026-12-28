// How far, in px, a scroll goes before it counts: a finger that rests on the page moves it 1 or 2
const LEAST = 4;
// How long after the last sign of a scroll the next one is another gesture: the page goes on a while after the finger or the wheel
const REST = 300;
const KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
/** The ones that also scroll with Control or Alt. The others are then a shortcut, as to change the tab or to go back. */
const TOGETHER = new Set(['ArrowUp', 'ArrowDown', 'Home', 'End']);
/** What takes those keys for itself, without scrolling the page. */
const TAKES = 'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="combobox"],[role="listbox"],[role="menu"],[role="radiogroup"],[role="slider"],[role="spinbutton"],[role="tablist"]';
/** How far something is scrolled. The page of an iPhone goes past its ends and comes back: that is no scroll. */
function placeOf(one) {
    const top = one === document.scrollingElement ? Math.max(0, Math.min(one.scrollTop, one.scrollHeight - one.clientHeight)) : one.scrollTop;
    return [one.scrollLeft, top];
}
/**
 * Calls `onscroll` once for each time a person scrolls what holds `piece`: with a finger, the wheel, the keys or the bar at the side. What the
 * browser or a script scrolls on its own is not one, as to show a field or for a keyboard, and neither is what scrolls inside the piece or a
 * page made bigger with two fingers. What it returns stops it.
 */
export function onPersonScroll(piece, onscroll) {
    // Where everything was the last time it was looked at. The page may already have moved when the first sign of a gesture arrives
    const places = new Map();
    for (let one = piece.parentElement; one; one = one.parentElement)
        places.set(one, placeOf(one));
    // Where it was when the gesture started, while there is one
    let from;
    let held = false;
    let moved = false;
    let told = false;
    let last = 0;
    const rests = () => !held && performance.now() - last > REST;
    function begin() {
        from = new Map(places);
        moved = told = false;
    }
    const stop = () => (from = undefined);
    /** A sign that the person is scrolling. */
    function sign() {
        if (!from || rests())
            begin();
        last = performance.now();
    }
    /** The finger or the button of the mouse is up: the page goes on only if it was already moving. */
    function up() {
        held = false;
        if (!moved)
            stop();
    }
    function wheel(event) {
        // With Control it makes the page bigger
        if (!event.ctrlKey)
            sign();
    }
    function key(event) {
        const at = event.target;
        if (!KEYS.has(event.key) || ((event.ctrlKey || event.altKey) && !TOGETHER.has(event.key)) || at.closest?.(TAKES) || (event.key === ' ' && at.closest?.('button,a,summary,[role="switch"]')))
            return;
        sign();
    }
    function touch(event) {
        held = event.touches.length === 1;
        stop();
    }
    function drag() {
        if (held)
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
        const was = from?.get(one);
        if (!was || rests())
            return;
        last = performance.now();
        moved = true;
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
    return () => ends.abort();
}

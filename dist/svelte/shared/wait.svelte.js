import { tick } from 'svelte';
import { milliseconds, token } from './motion';
/**
 * The wait of a button. It shows only when it passes 300 ms, so a shorter one never appears; when it ends, what the button says goes out
 * before its label comes back. `attach` goes on what holds the two, and `follow` on the button, which a group of fields can turn off too.
 */
export function createWait(busy) {
    /** It has waited at least once. */
    let began = $state(false);
    let shown = $state(false);
    /** It shows, or it is still going out. */
    let drawn = $state(false);
    let node;
    /** A `fieldset` around the button is off, and turns it off. */
    let off = $state(false);
    // A product that writes the same wait again does not start it again
    const waiting = $derived(!!busy() && !off);
    $effect(() => {
        if (!waiting)
            return;
        began = true;
        const timer = setTimeout(() => (shown = drawn = true), 300);
        return () => {
            clearTimeout(timer);
            shown = false;
        };
    });
    $effect(() => {
        if (shown || !drawn)
            return;
        const timer = setTimeout(() => (drawn = false), node ? milliseconds(token(node, '--motion-fast')) : 0);
        return () => clearTimeout(timer);
    });
    return {
        /** It waits now, also in the time in which it does not show it yet. */
        get waiting() {
            return waiting;
        },
        get began() {
            return began;
        },
        get shown() {
            return shown;
        },
        get drawn() {
            return drawn;
        },
        attach(element) {
            node = element;
        },
        /** Off wins over waiting, also when what is off is a group around the button. What is in the legend of a group stays on. */
        follow(button) {
            let groups = [];
            const look = () => void (off = groups.some((one) => one.disabled));
            const seen = new MutationObserver(look);
            const find = () => {
                seen.disconnect();
                groups = [];
                for (let one = button.closest('fieldset'); one; one = one.parentElement?.closest('fieldset') ?? null)
                    if (!one.querySelector(':scope>legend')?.contains(button))
                        groups.push(one);
                for (const one of groups)
                    seen.observe(one, { attributes: true, attributeFilter: ['disabled'] });
                look();
            };
            let on = true;
            find();
            // A layer or a section of a sheet takes its content out of the group it was written in, right after it is drawn
            void tick().then(() => on && find());
            return () => {
                on = false;
                seen.disconnect();
                // The one that takes its place can be a link, which no group turns off
                off = false;
            };
        },
        /** Draws in an element what the button says, and follows it. It is a copy: what the product put in the button is there once, with its `id`. */
        copy(element) {
            const label = node.firstElementChild;
            const draw = () => {
                const copy = label.cloneNode(true);
                for (const one of copy.querySelectorAll('[id]'))
                    one.removeAttribute('id');
                element.replaceChildren(...copy.childNodes);
            };
            draw();
            const seen = new MutationObserver(draw);
            seen.observe(label, { attributes: true, characterData: true, childList: true, subtree: true });
            return () => seen.disconnect();
        }
    };
}

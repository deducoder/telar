import { milliseconds, token } from './motion';
/**
 * The wait of a button. It shows only when it passes 300 ms, so a shorter one never appears; when it ends, what the button says goes out
 * before its label comes back. `attach` goes on what holds the two.
 */
export function createWait(busy) {
    /** It has waited at least once. */
    let began = $state(false);
    let shown = $state(false);
    /** It shows, or it is still going out. */
    let drawn = $state(false);
    let node;
    // A product that writes the same wait again does not start it again
    const waiting = $derived(!!busy());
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

import { untrack } from 'svelte';
import { focusable } from './focusable';
/**
 * Whether a content that scrolls has to be a stop itself: with nothing in it to reach, the keyboard could not read the rest of it. Who is
 * reading it keeps the focus: it stops being one when the focus leaves. `attach` goes on the content.
 */
export function reach() {
    let scrolls = $state(false);
    return {
        get scrolls() {
            return scrolls;
        },
        attach(body) {
            if (typeof ResizeObserver === 'undefined')
                return;
            const measure = () => {
                const over = body.scrollHeight > body.clientHeight || body.scrollWidth > body.clientWidth;
                scrolls = (over && focusable(body).length === 0) || (untrack(() => scrolls) && document.activeElement === body);
            };
            const sizes = new ResizeObserver(measure);
            const watch = () => {
                sizes.disconnect();
                for (const one of [body, ...body.children])
                    sizes.observe(one);
            };
            const changes = new MutationObserver(() => {
                watch();
                measure();
            });
            watch();
            measure();
            changes.observe(body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'hidden', 'inert', 'tabindex', 'aria-hidden', 'type', 'href', 'class', 'style', 'open'] });
            const left = () => queueMicrotask(measure);
            body.addEventListener('blur', left);
            return () => {
                sizes.disconnect();
                changes.disconnect();
                body.removeEventListener('blur', left);
            };
        }
    };
}

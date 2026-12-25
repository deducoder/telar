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
            // Only what comes in is watched again: what is watched anew while a change of size is told is an error of the page in Safari
            let watched = [];
            const watch = () => {
                const now = [body, ...body.children];
                for (const one of watched)
                    if (!now.includes(one))
                        sizes.unobserve(one);
                for (const one of now)
                    if (!watched.includes(one))
                        sizes.observe(one);
                watched = now;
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

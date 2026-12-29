/**
 * The change between the tabs of a product, inside a view transition: the page steps 24 to the side of the tab that was tapped, or only
 * fades when the tab is reached another way, while the tab bar stays. telar.css draws it from `data-t-change` on `<html>`, set only
 * while the change lasts, so nothing carries a view transition name at rest.
 */
import { carryTokens, dropTokens } from './view-transition';
/** The tab the person tapped: the next change steps toward its side if it goes where the tab leads, however long its page takes to load. */
let step = null;
/** An address as a tab and a navigation both write it: with no slash at the end of its path. */
const place = (url) => `${url.origin}${url.pathname.replace(/\/+$/, '') || '/'}${url.search}${url.hash}`;
/** The changes started, so an older one that ends late does not undo the attributes of a newer one. */
let changes = 0;
/** The action pill of the head of a tab, in `AppBar` or written with the classes: a `t-headpill`, or one action alone, a round `t-iconbtn`, which may come in the box of its tooltip. */
const PILL = ':is(.t-pagehead--tab,.t-appbar-acts)>:is(.t-headpill,.t-iconbtn,:is(.t-tipwrap,.t-tipped)>.t-iconbtn)';
/** Whether the pill of the head is on screen: one scrolled away neither reshapes nor fades, the new one only appears. */
function pillInView() {
    const pill = document.querySelector(PILL)?.getBoundingClientRect();
    return !!pill && pill.bottom > 0 && pill.top < innerHeight;
}
/** A name of its own for each icon in view in the pill, and not for those of its closed menu, the same on both pages for the same drawing, so an icon on both slides to its place. */
function nameIcons() {
    const taken = new Set();
    return [...(document.querySelector(PILL)?.querySelectorAll('svg') ?? [])].filter((icon) => !icon.closest('.t-menu-wrap')).map((icon) => {
        const drawing = icon.querySelector('path')?.getAttribute('d') ?? '';
        let hash = 0;
        for (let at = 0; at < drawing.length; at++)
            hash = (hash * 31 + drawing.charCodeAt(at)) | 0;
        let name = `t-act-${(hash >>> 0).toString(36)}`;
        while (taken.has(name))
            name += '-';
        taken.add(name);
        icon.style.setProperty('view-transition-name', name);
        icon.style.setProperty('view-transition-class', 't-act');
        return icon;
    });
}
/** A link that leads where the step leads starts a change of its own: the step still waiting was never used, and is dropped. */
function drop(event) {
    const link = step && event.target.closest?.('a[href]');
    if (link && place(new URL(link.getAttribute('href'), location.href)) === step.to)
        step = null;
}
/** Called by TabBar when a tab other than the current one is tapped: the next change steps toward its side. */
export function markTabStep(from, to, href) {
    step = { side: to > from ? 'r' : 'l', to: place(new URL(href, location.href)) };
    // Heard before the tap of a tab marks a new step; adding the same listener again does nothing
    addEventListener('click', drop, true);
}
/**
 * Changes the page inside a view transition: call it from the navigation of the product, before the page changes, as
 * `onNavigate((navigation) => changePage(navigation))` in SvelteKit. It resolves once the old page has been seen, so the navigation
 * goes on, and the transition waits for `navigation.complete`; a navigation that does not complete leaves the page as it was, with no
 * animation. Without view transitions it does nothing and the page changes at once.
 */
export function changePage(navigation) {
    const tapped = step && (!navigation.to || place(navigation.to.url) === step.to) ? step.side : null;
    step = null;
    if (!document.startViewTransition)
        return;
    const root = document.documentElement;
    const mine = ++changes;
    // Read before any write, so the page is laid out once. The old page is seen where it was scrolled to, above the new one wherever that is
    const top = document.querySelector('.t-screen-body')?.getBoundingClientRect().top ?? 0;
    const before = pillInView();
    carryTokens(root, document.querySelector('.t-screen') ?? root);
    root.dataset.tChange = tapped ? `step-${tapped}` : 'fade';
    if (!before)
        root.dataset.tPillAway = '';
    const named = before ? nameIcons() : [];
    return new Promise((resolve) => {
        const transition = document.startViewTransition(async () => {
            resolve();
            try {
                await navigation.complete;
            }
            catch {
                transition.skipTransition();
                return;
            }
            root.style.setProperty('--t-page-from', `${top - (document.querySelector('.t-screen-body')?.getBoundingClientRect().top ?? 0)}px`);
            delete root.dataset.tPillAway;
            // With a pill on both pages it reshapes, and its icons pair by their drawing; on one page only, it fades in its place whole
            const after = !!document.querySelector(PILL);
            if (before && after) {
                root.dataset.tPill = 'morph';
                named.push(...nameIcons());
            }
            else if (before || after)
                root.dataset.tPill = before ? 'out' : 'in';
        });
        const end = () => {
            for (const icon of named)
                for (const property of ['view-transition-name', 'view-transition-class'])
                    icon.style.removeProperty(property);
            if (mine !== changes)
                return;
            delete root.dataset.tChange;
            delete root.dataset.tPill;
            delete root.dataset.tPillAway;
            dropTokens(root, '--t-page-from');
        };
        // Skipped, its animations never start: that is no error
        transition.ready.catch(() => { });
        transition.finished.then(end, end);
    });
}

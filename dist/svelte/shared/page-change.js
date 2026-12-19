/**
 * The change between the tabs of a product, inside a view transition: the page steps 24 to the side of the tab that was tapped, or only
 * fades when the tab is reached another way, while the tab bar stays. telar.css draws it from `data-t-change` on `<html>`, set only
 * while the change lasts, so nothing carries a view transition name at rest.
 */
/** The tab the person tapped: the next change steps toward its side if it goes where the tab leads, however long its page takes to load. */
let step = null;
/** An address as a tab and a navigation both write it: with no slash at the end of its path. */
const place = (url) => `${url.origin}${url.pathname.replace(/\/+$/, '') || '/'}${url.search}${url.hash}`;
/** The changes started, so an older one that ends late does not undo the attributes of a newer one. */
let changes = 0;
/**
 * The tokens the change is drawn with. A view transition is drawn on `<html>`, above the `.telar` that holds the tokens when a product
 * puts it on `<body>`, so they are carried to `<html>` from the screen while the change lasts.
 */
const CARRIED = ['--ease-in', '--ease-out', '--spring', '--motion-fast', '--motion-base', '--motion-slide', '--motion-stagger', '--text'];
/** Called by TabBar when a tab other than the current one is tapped: the next change steps toward its side. */
export function markTabStep(from, to, href) {
    step = { side: to > from ? 'r' : 'l', to: place(new URL(href, location.href)) };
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
    const tokens = getComputedStyle(document.querySelector('.t-screen') ?? root);
    for (const name of CARRIED)
        root.style.setProperty(name, tokens.getPropertyValue(name));
    root.dataset.tChange = tapped ? `step-${tapped}` : 'fade';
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
        });
        const end = () => {
            if (mine !== changes)
                return;
            delete root.dataset.tChange;
            for (const name of [...CARRIED, '--t-page-from'])
                root.style.removeProperty(name);
        };
        // Skipped, its animations never start: that is no error
        transition.ready.catch(() => { });
        transition.finished.then(end, end);
    });
}

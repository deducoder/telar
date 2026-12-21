/**
 * The change between light and dark mode, inside a view transition: the page of before fades out over the new one, as when the tab changes.
 * telar.css draws it from `data-t-theme` on `<html>`, set only while the change lasts, so nothing carries a view transition name at rest.
 */
import { carryTokens, dropTokens } from '../shared/view-transition';
/** Names the icon for the transition, so it is drawn apart from the page: the one that leaves and the one that arrives never pair, and each gets the animation of the icons of an action. */
function name(icon, name) {
    icon.style.setProperty('view-transition-name', name);
    icon.style.setProperty('view-transition-class', 't-act');
}
/** The changes started, so an older one that ends late does not undo the attributes of a newer one. */
let changes = 0;
/**
 * Changes the mode of a product inside a view transition: call it from where the product changes it, as
 * `changeTheme(() => { choice = 'dark'; flushSync(); })`. `apply` changes the mode and, when it returns, the page is already drawn in the
 * new one (a Svelte product calls `flushSync` inside it), because the transition takes the new page from there. The old page was taken
 * before `apply` runs. `button` is the one that changes the mode: its icon shrinks and fades as it leaves, and the new one grows in its place,
 * like the icons of the pill of a tab; without it only the page fades. It resolves when the change ends. Without view transitions, or when the person asked for less motion, it only calls `apply`, and the mode changes at once.
 */
export function changeTheme(apply, button) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
        return Promise.resolve(apply());
    const root = document.documentElement;
    const mine = ++changes;
    carryTokens(root, document.querySelector('.telar') ?? root);
    root.dataset.tTheme = '';
    const named = [];
    const leaving = button?.querySelector('svg');
    if (leaving) {
        name(leaving, 't-theme-old');
        named.push(leaving);
    }
    const transition = document.startViewTransition(async () => {
        await apply();
        const arriving = button?.querySelector('svg');
        if (arriving) {
            name(arriving, 't-theme-new');
            named.push(arriving);
        }
    });
    const end = () => {
        for (const icon of named)
            for (const property of ['view-transition-name', 'view-transition-class'])
                icon.style.removeProperty(property);
        if (mine !== changes)
            return;
        delete root.dataset.tTheme;
        dropTokens(root);
    };
    // Skipped, its animations never start: that is no error
    transition.ready.catch(() => { });
    return transition.finished.then(end, (error) => {
        end();
        throw error;
    });
}

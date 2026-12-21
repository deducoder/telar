/**
 * The change between light and dark mode, inside a view transition: the page of before fades out over the new one, as when the tab changes.
 * telar.css draws it from `data-t-theme` on `<html>`, set only while the change lasts, so nothing carries a view transition name at rest.
 */
import { carryTokens, dropTokens } from '../shared/view-transition';
/** The changes started, so an older one that ends late does not undo the attributes of a newer one. */
let changes = 0;
/**
 * Changes the mode of a product inside a view transition: call it from where the product changes it, as
 * `changeTheme(() => { choice = 'dark'; flushSync(); })`. `apply` changes the mode and, when it returns, the page is already drawn in the
 * new one (a Svelte product calls `flushSync` inside it), because the transition takes the new page from there. The old page was taken
 * before `apply` runs. It resolves when the change ends. Without view transitions it only calls `apply`, and the mode changes at once.
 */
export function changeTheme(apply) {
    if (!document.startViewTransition)
        return Promise.resolve(apply());
    const root = document.documentElement;
    const mine = ++changes;
    carryTokens(root, document.querySelector('.telar') ?? root);
    root.dataset.tTheme = '';
    const transition = document.startViewTransition(async () => {
        await apply();
    });
    const end = () => {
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

/**
 * The change between the tabs of a product, inside a view transition: the page steps 24 to the side of the tab that was tapped, or only
 * fades when the tab is reached another way, while the tab bar stays. telar.css draws it from `data-t-change` on `<html>`, set only
 * while the change lasts, so nothing carries a view transition name at rest.
 */
/** Called by TabBar when a tab other than the current one is tapped: the next change steps toward its side. */
export declare function markTabStep(from: number, to: number, href: string): void;
/**
 * Changes the page inside a view transition: call it from the navigation of the product, before the page changes, as
 * `onNavigate((navigation) => changePage(navigation))` in SvelteKit. It resolves once the old page has been seen, so the navigation
 * goes on, and the transition waits for `navigation.complete`; a navigation that does not complete leaves the page as it was, with no
 * animation. Without view transitions it does nothing and the page changes at once.
 */
export declare function changePage(navigation: {
    complete: Promise<void>;
    to?: {
        url: URL;
    } | null;
}): Promise<void> | void;

/** How long a finger stays on a link before its menu opens. */
export const HOLD = 500;
/** How far a finger can move on the link and still be holding it, not scrolling. */
export const SLOP = 10;
/**
 * Whether a link leaves the app, the only ones the menu of Telar takes: another site, a phone or a mail. A full address of the app
 * itself stays in it. A link a product kept with `data-hold="menu"` has the menu of the browser instead.
 */
export function leavesApp(link, origin) {
    const href = link.getAttribute('href');
    if (!href || link.dataset.hold === 'menu')
        return false;
    if (/^(tel|mailto):/i.test(href.trim()))
        return true;
    try {
        const url = new URL(href, link.baseURI);
        return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== origin;
    }
    catch {
        return false;
    }
}
/** What is copied of a link: its address, and of a phone or a mail what is pasted, the number or the address without the scheme. */
export function copyText(href) {
    const scheme = /^(tel|mailto):([^?]*)/i.exec(href.trim());
    return scheme ? decodeURIComponent(scheme[2]) : href;
}

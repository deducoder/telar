/** How long a finger stays on a link before its menu opens. */
export declare const HOLD = 500;
/** How far a finger can move on the link and still be holding it, not scrolling. */
export declare const SLOP = 10;
/**
 * Whether a link leaves the app, the only ones the menu of Telar takes: another site, a phone or a mail. A full address of the app
 * itself stays in it. A link a product kept with `data-hold="menu"` has the menu of the browser instead.
 */
export declare function leavesApp(link: HTMLAnchorElement, origin: string): boolean;
/** What is copied of a link: its address, and of a phone or a mail what is pasted, the number or the address without the scheme. */
export declare function copyText(href: string): string;

export declare const EDGE = 16;
export declare const GAP = 8;
export declare function fitsAtRight(piece: DOMRect, width: number): boolean;
export declare function placeClosed(wrap: HTMLElement, place: () => void): void;
/**
 * Calls `onscroll` once for each time a person scrolls what holds `piece`: with a finger, the wheel, the keys or the bar at the side. What the
 * browser or a script scrolls on its own is not one, as to show a field or for a keyboard, and neither is what scrolls inside the piece or a
 * page made bigger with two fingers. What it returns stops it.
 *
 * With `onstart` it is for a panel that a move of the page could take to its other side. It is called from the first px, before `onscroll`. What
 * a box of the panel keeps to itself is then no sign, Page Up and Page Down are one also in a field or a menu, which leave them to the page, and
 * what is seen of the page over the keyboard of a phone counts as the page. While the page is on a trip of its own, where it is says nothing of the
 * person: how far the finger or the wheel goes up or down does.
 */
export declare function onPersonScroll(piece: Element, onscroll: () => void, onstart?: () => void): () => void;
interface Piece {
    /** What holds the trigger and the panel: a touch out of it closes the panel. */
    readonly wrap: HTMLElement | undefined;
    readonly trigger: HTMLElement | undefined;
    /** The panel, inside the `t-menu-wrap` that moves. */
    readonly panel: HTMLElement | undefined;
    /** Centered under its trigger, which sits alone in the middle. */
    readonly center?: boolean;
    /** At the left edge of its trigger, as a field, where its text starts; at the right one when it does not fit. */
    readonly start?: boolean;
    /**
     * Always whole in the window, even over part of its trigger, and drawn over the box that holds it (a sheet, a panel, a dialog), which would cut it or scroll. The page is no such box.
     * With `cut`, only where a box that holds it cuts it or scrolls: it keeps the place it has in the page, and moves from there only as far
     * as it needs to be whole.
     */
    readonly over?: boolean | 'cut';
    /**
     * For a panel of `over` that can be shorter: takes the size that suits the room over and under its trigger, and says whether it goes
     * over it. `up` is where it is now, when it is already open.
     */
    readonly fit?: (above: number, below: number, up?: boolean) => boolean;
    /**
     * For a panel of `over`: the edge of its trigger it goes at, or its middle. It moves from there only as far as the margins of the window
     * ask, and `points` says where its arrow goes.
     */
    readonly align?: 'start' | 'center' | 'end';
    /** The side it goes to in a browser that cannot take it over the box that holds it, while it fits there. `fit` says it everywhere else. */
    readonly side?: 'bottom' | 'top';
    /**
     * For a panel of `over` with `align` and `fit`: it chooses its side and its size when it opens, and again only when its room changes, never because
     * something scrolls. Between those it goes with its trigger as it is, even out of the window, and closes when the trigger is out of sight, or under a bar that stays.
     * A finger out of it closes it as it lifts: one that scrolls is not a press.
     */
    readonly steady?: boolean;
    /** Asked before Escape or a press out of it closes the panel: `false` keeps it open, with the focus where it is. */
    readonly beforeclose?: (by: 'escape' | 'outside') => boolean | void;
    open: boolean;
}
/** A panel that appears over the content, next to what opens it: where it goes, when it shows and what closes it. */
export declare function anchored(piece: Piece): {
    readonly shown: boolean;
    readonly up: boolean;
    readonly left: number | undefined;
    readonly top: number | undefined;
    /** Over the box that holds it: `top` and `left` are from the window. */
    readonly lifted: boolean;
    /** Lifted, and placed in the page: `top` and `left` are from its start, and the page moves it. */
    readonly paged: boolean;
    /** Where the arrow of a panel with `align` goes, from the left of the panel: `null` while the panel covers its trigger, and nothing before it is placed. */
    readonly points: number | null | undefined;
    /** It fitted at neither side in the page, which goes to show it: the focus must not take the page anywhere. */
    readonly brought: boolean;
    /** The page is at once where it was going to show it. */
    arrive: () => false | void | undefined;
    close: (returnFocus?: boolean, still?: boolean) => void;
    toggle: () => void;
    look: () => void;
    onescape: (event: KeyboardEvent) => void;
};
export {};

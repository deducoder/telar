export declare function floor(from: number, end?: number): number;
/**
 * How far the page can go up before `piece` is `gap` under the bars at the top of the window, or under its edge. A bar is what stays at that
 * edge, or stacks from it, over the column of the piece: also the ones that only get there as the page moves, unless the page is `still`. A
 * notice, a bubble or a bar at the bottom is none. Less than 0 when it is already nearer.
 */
export declare function rise(piece: Element, gap: number, still?: boolean): number;
/** What cuts a panel that lives in the content: the box its nearest ancestor scrolls in, or the window, and how far each one is scrolled. */
export declare function around(piece: Element): {
    top: number;
    right: number;
    bottom: number;
    before: number;
};
export declare function opensUp(piece: DOMRect, height: number, gap: number, room?: {
    top: number;
    bottom: number;
    before: number;
}): boolean;
/** What a person sees of the window: a keyboard, or the view that Safari scrolls for it, leaves part of it out. A page made bigger with two fingers loses nothing. */
export declare function view(): {
    start: number;
    end: number;
};
/**
 * What is seen, for a panel next to `trigger`. Safari can say with its keyboard open that the view is far down a window whose pieces are
 * already measured from what is seen. The trigger gives it away: `held`, pressed just now or with the focus, some of it is in sight, and the
 * point of the press, `at`, always is. If by those numbers it would not be, what is seen starts with the window, for as long as the view says
 * that same place.
 */
export declare function viewFor(): (trigger: DOMRect, held: boolean, at?: number) => {
    start: number;
    end: number;
};
/** The size of what is seen, and how much of its height is only the bars of the browser, which come and go while the page scrolls. */
export interface Room {
    width: number;
    height: number;
    bars: number;
}
/** Whether the keyboard of a phone is open: it takes more of the window than any bar of the browser. */
export declare function keyboardIsOpen(): boolean;
/** The room there is now. The bars are measured only when they are not given. Two fingers that make the page bigger leave the same room. */
export declare function roomNow(bars?: number): Room;
/** Whether it is another room: a window with another size, a phone that turned or a keyboard. Where it is scrolled says nothing, and the bars that a scroll hides or brings back are the same room. */
export declare const otherRoom: (before: Room, now: Room) => boolean;

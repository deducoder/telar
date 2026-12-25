export declare const EDGE = 16;
export declare const GAP = 8;
export declare function fitsAtRight(piece: DOMRect, width: number): boolean;
export declare function placeClosed(wrap: HTMLElement, place: () => void): void;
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
    /** Always whole in the window, even over part of its trigger, and drawn over the box that holds it (a sheet, a panel, a dialog), which would cut it or scroll. The page is no such box. */
    readonly over?: boolean;
    /**
     * For a panel of `over` that can be shorter: takes the size that suits the room over and under its trigger, and says whether it goes
     * over it. `up` is where it is now, when it is already open.
     */
    readonly fit?: (above: number, below: number, up?: boolean) => boolean;
    open: boolean;
}
/** A panel that appears over the content, next to what opens it: where it goes, when it shows and what closes it. */
export declare function anchored(piece: Piece): {
    readonly shown: boolean;
    readonly up: boolean;
    readonly left: number | undefined;
    readonly top: number | undefined;
    close: (returnFocus?: boolean, still?: boolean) => void;
    toggle: () => void;
    look: () => void;
    onescape: (event: KeyboardEvent) => void;
};
export {};

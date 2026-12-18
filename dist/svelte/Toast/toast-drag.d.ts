/** How far up a toast is dragged to be taken away, in px (07c Toast, Gestures). */
export declare const DISMISS_DISTANCE = 32;
/** The speed of a drag is the one of its last moments: a person may hold a toast for a while and then flick it. */
export declare const SPEED_WINDOW = 100;
export interface Sample {
    y: number;
    at: number;
}
/** The samples of the last `SPEED_WINDOW` ms, with `sample` as the newest, and before them the one that came just earlier: the anchor a first move after a long hold is measured from. */
export declare function remember(trail: Sample[], sample: Sample): Sample[];
/** How fast the finger goes up, in px/ms, when it is lifted at `y` and `now` (negative if it goes down). The anchor counts as if it was put in the window. */
export declare function upwardSpeed(trail: Sample[], y: number, now: number): number;
/** How far a toast goes for each px the finger goes up: half, so it is still on the screen to be seen leaving when it is let go (07c Toast, Gestures). */
export declare const FOLLOW = 0.5;
/** How far up the finger goes for the toast to be as small as it gets while it is held, in px (07c Toast, Motion). */
export declare const SHRINK_DISTANCE = 96;
/** How much farther up a toast goes while it leaves from where it was let go, in px. */
export declare const LAST_RISE = 8;
/** How a toast is drawn while a finger has taken it up `p` of the way (0 none, 1 all of it): smaller, to 60 %, and fainter, to 50 %, all of it, icon and text alike. */
export declare function shrink(p: number): {
    scale: number;
    opacity: number;
};
/** Whether letting go of a toast that was dragged `dy` px (up is negative) at `speed` px/ms upward takes it away. */
export declare function leaves(dy: number, speed: number): boolean;
/** The circle a toast is born from and folds back into, in px (07c Toast, Motion). */
export declare const CIRCLE = 48;
/**
 * How a toast `width` px wide, whose icon has its center `icon` px from its left edge, is drawn folded by `p` (0 open, 1 its circle
 * of 48): how far each half of its circle (`t-toast-end`) goes toward its center, and how far its icon goes toward that center;
 * the stretch between the halves (`t-toast-mid`) narrows by `p` itself. Only transforms: its box keeps its size, so what is around
 * it never moves.
 */
export declare function fold(width: number, icon: number, p: number): {
    end: number;
    shift: number;
};

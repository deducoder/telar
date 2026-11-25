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
/** Whether letting go of a toast that was dragged `dy` px (up is negative) at `speed` px/ms upward takes it away. */
export declare function leaves(dy: number, speed: number): boolean;

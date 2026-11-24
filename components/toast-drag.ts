import { CLOSE_SPEED } from './sheet-drag';

/** How far up a toast is dragged to be taken away, in px (07c Toast, Gestures). */
export const DISMISS_DISTANCE = 32;
/** The speed of a drag is the one of its last moments: a person may hold a toast for a while and then flick it. */
export const SPEED_WINDOW = 100;

export interface Sample {
	y: number;
	at: number;
}

/** The samples of the last `SPEED_WINDOW` ms, with `sample` as the newest. */
export function remember(trail: Sample[], sample: Sample): Sample[] {
	return [...trail, sample].filter((one) => sample.at - one.at <= SPEED_WINDOW);
}

/** How fast the finger goes up, in px/ms, when it is lifted at `y` and `now` (negative if it goes down). */
export function upwardSpeed(trail: Sample[], y: number, now: number): number {
	const first = trail[0];
	if (!first) return 0;
	return (first.y - y) / Math.max(now - first.at, 1);
}

/** Whether letting go of a toast that was dragged `dy` px (up is negative) at `speed` px/ms upward takes it away. */
export function leaves(dy: number, speed: number): boolean {
	return dy <= -DISMISS_DISTANCE || (dy < 0 && speed > CLOSE_SPEED);
}

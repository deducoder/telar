export const EXPAND_DISTANCE = 80;
export const CLOSE_SPEED = 0.5;

/** What a drag of `dy` px (down is positive) that lasted `elapsed` ms does to a sheet of `height` px. */
export function release(dy: number, height: number, elapsed: number): 'close' | 'expand' | 'stay' {
	if (dy < -EXPAND_DISTANCE) return 'expand';
	if (dy <= 0) return 'stay';
	return dy > height / 3 || dy / Math.max(elapsed, 1) > CLOSE_SPEED ? 'close' : 'stay';
}

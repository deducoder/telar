import { describe, expect, it } from 'vitest';
import { fold, leaves, remember, shrink, upwardSpeed } from '../toast-drag';

describe('leaves', () => {
	it('takes the toast away when it goes up 32 px', () => {
		expect(leaves(-32, 0)).toBe(true);
		expect(leaves(-31.9, 0)).toBe(false);
	});

	it('takes it away when it is let go faster than 0.5 px/ms upward, however little it went', () => {
		expect(leaves(-9, 0.51)).toBe(true);
		expect(leaves(-9, 0.5)).toBe(false);
	});

	it('never takes it away going down, or without moving', () => {
		expect(leaves(30, 9)).toBe(false);
		expect(leaves(0, 9)).toBe(false);
	});
});

describe('upwardSpeed', () => {
	it('reads the last 100 ms of the drag, not the whole of it', () => {
		let trail = remember([], { y: 600, at: 0 });
		trail = remember(trail, { y: 590, at: 1500 });
		trail = remember(trail, { y: 570, at: 1510 });
		expect(upwardSpeed(trail, 560, 1520)).toBeCloseTo(30 / 20, 5);
	});

	it('keeps the sample before the window, so one move after a long hold still has something to be measured from', () => {
		const trail = remember([{ y: 500, at: 0 }], { y: 440, at: 1500 });
		expect(trail).toEqual([{ y: 500, at: 0 }, { y: 440, at: 1500 }]);
		// A flick: 60 px up in the last 100 ms, let go where the move ended.
		expect(upwardSpeed(trail, 440, 1510)).toBeCloseTo(0.6, 5);
		expect(leaves(-60 + 52, upwardSpeed(trail, 440, 1510))).toBe(true);
	});

	it('is 0 with nothing to compare and does not divide by a zero time', () => {
		expect(upwardSpeed([], 10, 5)).toBe(0);
		expect(upwardSpeed([{ y: 10, at: 5 }], 0, 5)).toBe(10);
	});

	it('is negative when the finger goes down', () => {
		expect(upwardSpeed([{ y: 10, at: 0 }], 30, 10)).toBe(-2);
	});
});

describe('fold', () => {
	it('leaves the toast whole when it is open', () => {
		expect(fold(328, 26, 0)).toEqual({ end: 0, shift: 0 });
	});

	it('closes it into its circle of 48, with the icon at the center', () => {
		const { end, shift } = fold(328, 26, 1);
		// Each half goes in by what the pill has beyond the circle on its side.
		expect(end).toBe(140);
		expect(328 - 2 * end).toBe(48);
		expect(26 + shift).toBe(328 / 2);
	});

	it('closes it from both sides toward the center as it goes', () => {
		expect(fold(120, 26, 0.5)).toEqual({ end: 18, shift: 17 });
	});
});

describe('shrink', () => {
	it('leaves a toast as it is when the finger has not taken it up', () => {
		expect(shrink(0)).toEqual({ scale: 1, opacity: 1 });
	});

	it('makes all of it smaller, to 60 %, and fainter, to 50 %, when the finger has taken it all the way', () => {
		expect(shrink(1)).toEqual({ scale: 0.6, opacity: 0.5 });
	});

	it('goes there in proportion to how far the finger went', () => {
		const half = shrink(0.5);
		expect(half.scale).toBeCloseTo(0.8, 10);
		expect(half.opacity).toBeCloseTo(0.75, 10);
	});
});

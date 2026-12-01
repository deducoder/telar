import { describe, expect, it } from 'vitest';
import tokens from '../../../tokens/tokens.json';
import { BACK, CLOSE, shape } from '../morph';

const icon = (name: string) => (tokens.icons.base as { name: string; path: string }[]).find((one) => one.name === name)!.path;

/** The corners of each subpath of a path made only of `M`, `L` and `Z` with absolute corners. */
const bars = (path: string) =>
	path
		.split('Z')
		.filter(Boolean)
		.map((bar) =>
			bar
				.slice(1)
				.split('L')
				.map((corner) => corner.split(' ').map(Number) as [number, number])
		);

/** The least width of a convex polygon: the shortest distance between two parallel lines that hold it. */
function thickness(corners: [number, number][]): number {
	let least = Infinity;
	for (let at = 0; at < corners.length; at++) {
		const [ax, ay] = corners[at];
		const [bx, by] = corners[(at + 1) % corners.length];
		const length = Math.hypot(bx - ax, by - ay);
		if (!length) continue;
		const far = Math.max(...corners.map(([x, y]) => Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length));
		least = Math.min(least, far);
	}
	return least;
}

describe('the morph between the close and the back arrow', () => {
	it('starts and ends as the two icons of Material Symbols that tokens.json keeps, to the letter', () => {
		expect(CLOSE).toBe(icon('close'));
		expect(BACK).toBe(icon('arrow_back'));
		expect(shape(0)).toBe(icon('close'));
		expect(shape(1)).toBe(icon('arrow_back'));
		expect(shape(-0.2)).toBe(CLOSE);
		expect(shape(1.2)).toBe(BACK);
	});

	it('is three bars of the same thickness the whole way, never a stretched shape', () => {
		for (const progress of [0.15, 0.25, 0.5, 0.75, 0.95]) {
			const found = bars(shape(progress));
			expect(found).toHaveLength(3);
			for (const bar of found) expect(Math.abs(thickness(bar) - 80)).toBeLessThan(1.5);
		}
	});

	it('draws each bar with its corners in the same order, so the bars turn the same way and overlap without a hole', () => {
		const area = (corners: [number, number][]) =>
			corners.reduce((sum, [x, y], at) => sum + (x * corners[(at + 1) % corners.length][1] - corners[(at + 1) % corners.length][0] * y), 0) / 2;
		for (const progress of [0.1, 0.5, 0.9]) for (const bar of bars(shape(progress))) expect(area(bar)).toBeGreaterThan(0);
	});

	it('moves only forward: the shaft of the arrow grows from the middle', () => {
		const width = (progress: number) => {
			const [, , shaft] = bars(shape(progress));
			return Math.max(...shaft.map(([x]) => x)) - Math.min(...shaft.map(([x]) => x));
		};
		expect(width(0.25)).toBeLessThan(width(0.5));
		expect(width(0.5)).toBeLessThan(width(0.75));
	});
});

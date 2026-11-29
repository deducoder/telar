import { describe, expect, it } from 'vitest';
import { keepInside } from '../drag-bounds';

describe('keepInside', () => {
	// A row of 40 that is naturally at 100, in a list from 80 to 300
	it('lets the drag through while the row stays inside', () => {
		expect(keepInside(30, 100, 40, 80, 300)).toBe(30);
	});

	it('stops the row at the top of the list', () => {
		expect(keepInside(-90, 100, 40, 80, 300)).toBe(-20);
	});

	it('stops the row at the bottom of the list', () => {
		expect(keepInside(500, 100, 40, 80, 300)).toBe(160);
	});

	it('keeps the top when the row is taller than the list', () => {
		expect(keepInside(10, 100, 300, 80, 300)).toBe(-20);
	});
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('code input on a phone', () => {
	it('fits a six-digit code in a 390 px screen without horizontal scroll', async () => {
		const page = await openFixture('CodeInputFixture', { width: 390, height: 844, props: { length: 6 } });
		try {
			const boxes = await page.evaluate(
				`[...document.querySelectorAll('.t-code-input > span')].map((s) => { const r = s.getBoundingClientRect(); return [r.left, r.right, r.width, r.height]; })`
			);
			const scroll = await page.evaluate(`document.documentElement.scrollWidth`);
			expect(boxes).toHaveLength(6);
			expect(scroll).toBeLessThanOrEqual(390);
			// The boxes stay inside the 16 px margins.
			expect(boxes[0][0]).toBeGreaterThanOrEqual(16);
			expect(boxes[5][1]).toBeLessThanOrEqual(390 - 16);
		} finally {
			await page.close();
		}
	});

	it('keeps the boxes of the canvas, 56 x 64 with 8 between, where the code fits', async () => {
		const page = await openFixture('CodeInputFixture', { width: 390, height: 844, props: { length: 4 } });
		try {
			const boxes = (await page.evaluate(
				`[...document.querySelectorAll('.t-code-input > span')].map((s) => { const r = s.getBoundingClientRect(); return [r.left, r.right, r.width, r.height]; })`
			)) as number[][];
			expect(boxes.map((b) => [b[2], b[3]])).toEqual(Array(4).fill([56, 64]));
			expect(boxes[1][0] - boxes[0][1]).toBe(8);
		} finally {
			await page.close();
		}
	});
});

describe('code input at 320 px', () => {
	it('shrinks the boxes to fit inside the margins', async () => {
		const page = await openFixture('CodeInputFixture', { width: 320, height: 640, props: { length: 6 } });
		try {
			const boxes = (await page.evaluate(
				`[...document.querySelectorAll('.t-code-input > span')].map((s) => { const r = s.getBoundingClientRect(); return [r.left, r.right, r.width, r.height]; })`
			)) as number[][];
			expect(boxes[0][0]).toBeGreaterThanOrEqual(16);
			expect(boxes[5][1]).toBeLessThanOrEqual(320 - 16);
			expect(await page.evaluate(`document.documentElement.scrollWidth`)).toBeLessThanOrEqual(320);
			expect(boxes[0][3]).toBe(64);
		} finally {
			await page.close();
		}
	});
});

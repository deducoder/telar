import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;

describe('scrolling body of a sheet', () => {
	it.each(['SheetFixture', 'SheetFormFixture'])('%s: its edge is the sheet edge and the 16 margin is inside it', async (fixture) => {
		const page = await openFixture(fixture, phone);
		try {
			const sheet = await page.rect('.t-sheet');
			const body = await page.rect('.t-sheet .body');
			expect(body.left).toBeCloseTo(sheet.left, 0);
			expect(body.right).toBeCloseTo(sheet.right, 0);
			const padding = await page.style('.t-sheet .body', ['paddingLeft', 'paddingRight']);
			expect(padding).toEqual({ paddingLeft: '16px', paddingRight: '16px' });
		} finally {
			await page.close();
		}
	});

	it('keeps the fields at their width and 16 from the edge, with room for a 2 px outline inside the scrolling box', async () => {
		const page = await openFixture('SheetFormFixture', phone);
		try {
			const sheet = await page.rect('.t-sheet');
			const body = await page.rect('.t-sheet .body');
			const field = await page.rect('#name');
			expect(field.left).toBeCloseTo(sheet.left + 16, 0);
			expect(field.right).toBeCloseTo(sheet.right - 16, 0);
			expect(field.width).toBeCloseTo(sheet.width - 32, 0);
			expect(body.right - (field.right + 2)).toBeGreaterThanOrEqual(0);
			expect(field.left - 2 - body.left).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});
});

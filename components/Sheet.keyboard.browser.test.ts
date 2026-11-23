import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
const KEYBOARD = 320;

describe('an extended sheet with a section and a field, with the keyboard open', () => {
	it('keeps the size and the place of the sheet in the section, and the field in sight', async () => {
		const page = await openFixture('ExtendedSheetWithSection', phone);
		try {
			await page.raw.waitForSelector('.t-sheet');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			await page.raw.click('#more');
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet').length === 2 && [...document.querySelectorAll('.t-sheet')].every((one) => one.getAnimations().length === 0));
			await page.raw.focus('#inside');
			await page.cutViewport({ height: 760 - KEYBOARD });
			await page.raw.waitForTimeout(500);
			const [sheet, section] = await page.evaluate(() =>
				[...document.querySelectorAll('.t-sheet')].map((one) => {
					const { top, bottom, left, right } = one.getBoundingClientRect();
					return { top, bottom, left, right };
				})
			);
			expect(section.top).toBeCloseTo(sheet.top, 0);
			expect(section.bottom).toBeCloseTo(sheet.bottom, 0);
			// The sheet steps aside to the left under its section, so only the section is on the screen.
			expect(section.left).toBeCloseTo(0, 0);
			expect(section.right).toBeCloseTo(360, 0);
			expect(section.bottom).toBeCloseTo(760 - KEYBOARD, 0);
			const field = await page.rect('#inside');
			expect(field.top).toBeGreaterThanOrEqual(0);
			expect(field.bottom).toBeLessThanOrEqual(760 - KEYBOARD);
		} finally {
			await page.close();
		}
	});
});


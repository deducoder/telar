import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);

/** How many of the 45 buttons of the calendar a person can touch, each one brought into view by the scroll of what holds it. */
const reached = (page: FixturePage) =>
	page.raw.evaluate(() =>
		[...document.querySelectorAll('.t-cal button')].filter((one) => {
			one.scrollIntoView({ block: 'nearest' });
			const { x, y, width, height } = one.getBoundingClientRect();
			return one.contains(document.elementFromPoint(x + width / 2, y + height / 2));
		}).length
	);

describe('the calendar of a DatePicker where neither side has room', () => {
	it.each([
		[1280, 800, '0'],
		[1440, 900, '2'],
		[1024, 768, '3'],
		[1280, 800, '8']
	])('is whole within the scroll of its sheet at %i by %i, with %s lines before it', async (width, height, lines) => {
		const page = await openFixture('SheetDateFixture', { width, height, props: { lines } });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			await page.raw.click('button#day');
			await shown(page);
			expect(await reached(page)).toBe(45);
		} finally {
			await page.close();
		}
	});

	it.each([['290'], ['330'], ['10']])('never goes over the start of the page, with its field %s under it', async (top) => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 640, props: { top } });
		try {
			await page.raw.click('button#day');
			await shown(page);
			const seen = await page.rect('.t-cal');
			expect([seen.top >= 0, seen.bottom <= 640]).toEqual([true, true]);
			expect(await reached(page)).toBe(45);
		} finally {
			await page.close();
		}
	});
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = async (page: FixturePage) => {
	await page.raw.click('button#day');
	await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
};

/** What a person sees of the field and of its calendar in a window, and how the box that holds them is. */
const seen = (page: FixturePage, box: string, scrolls: string) =>
	page.raw.evaluate(
		([box, scrolls]) => {
			const place = (selector: string) => {
				const { left, top, right, bottom } = document.querySelector(selector)!.getBoundingClientRect();
				return { left, top, right, bottom };
			};
			const body = document.querySelector(scrolls)!;
			const [field, calendar] = [place('button#day'), document.querySelector('.t-cal') && place('.t-cal')];
			const hit = (x: number, y: number, what: string) => !!document.elementFromPoint(x, y)?.closest(what);
			return {
				still: { box: place(box), field, scrollTop: body.scrollTop, scrollHeight: body.scrollHeight },
				fieldSeen: hit(field.right - 20, field.top + 4, '#day') && hit(field.right - 20, field.bottom - 4, '#day'),
				calendar,
				// Its four corners, which nothing cuts or covers
				whole: !!calendar && [calendar.left + 20, calendar.right - 20].every((x) => [calendar.top + 4, calendar.bottom - 4].every((y) => hit(x, y, '.t-cal')))
			};
		},
		[box, scrolls]
	);

describe('the calendar of a DatePicker in a short sheet', () => {
	it.each([
		['0', 1280, 800],
		['1', 1280, 800],
		['3', 1440, 900],
		['0', 1024, 768]
	])('is over it, whole and 8 over its field, and moves nothing of the sheet, with %s lines before it at %i by %i', async (lines, width, height) => {
		const page = await openFixture('SheetDateFixture', { width, height, props: { lines } });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			const before = await seen(page, '.t-sheet', '.t-sheet .body');
			await open(page);
			const after = await seen(page, '.t-sheet', '.t-sheet .body');
			expect(after.still).toEqual(before.still);
			expect([after.fieldSeen, after.whole]).toEqual([true, true]);
			expect(after.calendar!.left).toBe(after.still.field.left);
			expect(after.still.field.top - after.calendar!.bottom).toBeCloseTo(8, 1);
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLElement).dataset.day)).toBe('2026-12-22');
		} finally {
			await page.close();
		}
	});

	it('is under its field when it fits there, on a tablet too', async () => {
		const page = await openFixture('SheetDateFixture', { width: 768, height: 1024, touch: true });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			const before = await seen(page, '.t-sheet', '.t-sheet .body');
			await open(page);
			const after = await seen(page, '.t-sheet', '.t-sheet .body');
			expect(after.still).toEqual(before.still);
			expect(after.whole).toBe(true);
			expect(after.calendar!.top - after.still.field.bottom).toBeCloseTo(8, 1);
		} finally {
			await page.close();
		}
	});
});

describe('the calendar of a DatePicker in another box', () => {
	it.each([
		['panel', '.t-sidepanel', '.t-sidepanel'],
		['view', '.t-dialog', '.t-sidepanel-body'],
		['dialog', '.t-dialog', '.t-dialog']
	])('is over the %s, whole and next to its field, and moves nothing of it', async (box, selector, scrolls) => {
		const page = await openFixture('DateBoxFixture', { width: 1280, height: 800, props: { box } });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, selector);
			const before = await seen(page, selector, scrolls);
			await open(page);
			const after = await seen(page, selector, scrolls);
			expect(after.still).toEqual(before.still);
			expect([after.fieldSeen, after.whole]).toEqual([true, true]);
			const { field } = after.still;
			expect(Math.min(Math.abs(field.top - after.calendar!.bottom), Math.abs(after.calendar!.top - field.bottom))).toBeCloseTo(8, 1);
		} finally {
			await page.close();
		}
	});
});

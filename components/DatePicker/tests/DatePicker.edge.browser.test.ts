import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = async (page: FixturePage, id = 'day') => {
	await page.raw.click(`button#${id}`);
	await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
};
const { round } = Math;

/** Whether nothing cuts or covers the four corners of the calendar. */
const whole = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const { left, right, top, bottom } = document.querySelector('.t-cal')!.getBoundingClientRect();
		return [left + 20, right - 20].every((x) => [top + 4, bottom - 4].every((y) => !!document.elementFromPoint(x, y)?.closest('.t-cal')));
	});

interface Place {
	fixture: string;
	props: Record<string, string>;
	layer?: string;
	/** What would move if its calendar were brought into view. */
	scrolls: string;
	/** The field, `day` unless it is in a section. */
	id?: string;
}

/** Where a day is with too little room over it and under it. */
const places: Record<string, Place> = {
	page: { fixture: 'DatePickerFixture', props: { top: '260' }, scrolls: 'html' },
	'page that starts with it': { fixture: 'DatePickerFixture', props: { top: '190' }, scrolls: 'html' },
	sheet: { fixture: 'SheetDateFixture', props: { lines: '0' }, layer: '.t-sheet', scrolls: '.t-sheet .body' },
	dialog: { fixture: 'DateBoxFixture', props: { box: 'dialog' }, layer: '.t-dialog', scrolls: '.t-dialog-body' },
	'wide dialog': { fixture: 'DateBoxFixture', props: { box: 'wide' }, layer: '.t-dialog', scrolls: '.t-dialog-body' },
	panel: { fixture: 'DateBoxFixture', props: { box: 'panel', lines: '6' }, layer: '.t-sidepanel', scrolls: '.t-sidepanel-body' },
	section: { fixture: 'SheetDateFixture', props: { lines: '1' }, layer: '.t-sheet', scrolls: '.t-sheet .body:has(#inside)', id: 'inside' }
};

describe('the calendar of a DatePicker with room at neither side', () => {
	it.each(Object.keys(places).flatMap((place) => [[place, 1366], [place, 1024]] as [string, number][]))('is whole in the window, 8 from its edge and in the column of its field, in a %s at %i by 650', async (place, width) => {
		const { fixture, props, layer, scrolls, id = 'day' } = places[place];
		const page = await openFixture(fixture, { width, height: 650, props });
		try {
			await page.raw.waitForSelector('button#day');
			if (id === 'inside') await page.raw.click('#open-section');
			await page.raw.waitForSelector(`button#${id}`);
			if (layer) await still(page.raw, layer);
			const field = await page.rect(`button#${id}`);
			const [above, below] = [field.top, 650 - field.bottom];
			// It is the case it says: 378 of the calendar, 8 to its field and 8 to the edge
			expect(Math.max(above, below)).toBeLessThan(378 + 16);
			const scroll = () => page.raw.evaluate((scrolls) => [document.querySelector(scrolls)!.scrollTop, document.querySelector(scrolls)!.scrollHeight], scrolls);
			const before = await scroll();
			await open(page, id);
			const calendar = await page.rect('.t-cal');
			expect([calendar.top, calendar.bottom].map(round)).toEqual(above > below ? [8, 386] : [264, 642]);
			// Over part of its field, and nothing of its box is over it
			expect(above > below ? calendar.bottom - field.top : field.bottom - calendar.top).toBeGreaterThan(0);
			expect(await whole(page)).toBe(true);
			expect(round(calendar.left - field.left)).toBe(0);
			expect(await page.rect(`button#${id}`)).toEqual(field);
			expect(await scroll()).toEqual(before);
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLElement).dataset.day)).toBe('2026-12-22');
		} finally {
			await page.close();
		}
	});

	// Under its field there are 462 px less than the window; over it, 422, where it fits
	it.each([
		['under it with 398 px there', 860, 'under'],
		['over it with 390 px under it', 852, 'over']
	])('opens beside its field, %s: it fits with 8 to the field and 8 to the edge', async (_, height, side) => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height, props: { top: '376' } });
		try {
			const field = await page.rect('button#day');
			expect([field.top, height - field.bottom]).toEqual([422, side === 'under' ? 398 : 390]);
			await open(page);
			const calendar = await page.rect('.t-cal');
			expect(side === 'under' ? calendar.top - field.bottom : field.top - calendar.bottom).toBeCloseTo(8, 1);
		} finally {
			await page.close();
		}
	});

	it.each([
		['DatePickerFixture', { top: '60' }],
		['SheetDateFixture', { lines: '0' }]
	])('lets every week be reached in a window shorter than it, as with a big zoom, in %s', async (fixture, props) => {
		const page = await openFixture(fixture, { width: 683, height: 325, props });
		try {
			await page.raw.waitForSelector('button#day');
			await page.quiet();
			await open(page);
			const calendar = await page.rect('.t-cal');
			expect([calendar.top, calendar.bottom].map(round)).toEqual([8, 317]);
			const last = page.raw.locator('.t-cal-days [role="row"]:last-child button').last();
			await last.scrollIntoViewIfNeeded();
			expect(await last.evaluate((node) => {
				const { x, y, width, height } = node.getBoundingClientRect();
				return node.contains(document.elementFromPoint(x + width / 2, y + height / 2));
			})).toBe(true);
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('sticks to the edge too when the window loses its room while it is open', async () => {
		const page = await openFixture('DateBoxFixture', { width: 1366, height: 1000, props: { box: 'dialog' } });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-dialog');
			await open(page);
			await page.raw.setViewportSize({ width: 1366, height: 650 });
			const inside = async () => {
				const calendar = await page.rect('.t-cal');
				return [calendar.top >= 8, calendar.bottom <= 642];
			};
			await expect.poll(inside).toEqual([true, true]);
			await page.quiet();
			expect(await inside()).toEqual([true, true]);
		} finally {
			await page.close();
		}
	});

	it('closes on the page when the window loses the place of its field, as over a box', async () => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 800, props: { top: '500' } });
		try {
			await open(page);
			await page.raw.setViewportSize({ width: 1280, height: 500 });
			await page.raw.waitForFunction(() => !document.querySelector('.t-cal'), undefined, { timeout: 5000 });
			expect((await page.rect('button#day')).top).toBeGreaterThan(500);
			expect([await page.attribute('button#day', 'aria-expanded'), await page.raw.locator('.t-cal').count()]).toEqual(['false', 0]);
			expect(await page.raw.evaluate(() => [document.activeElement!.id, window.scrollY])).toEqual(['day', 0]);
		} finally {
			await page.close();
		}
	});
});

describe('the calendar of a DatePicker with the keyboard of a tablet', () => {
	it.each([true, false])('is whole over it, next to its field, with the keyboard there before it opens: %s', async (before) => {
		const page = await openFixture('DatePickerFixture', { width: 768, height: 1024, touch: true, props: { top: '400' } });
		try {
			await page.raw.waitForSelector('button#day');
			if (before) await page.cutViewport({ height: 700 });
			await open(page);
			if (!before) await page.cutViewport({ height: 700 });
			await page.quiet();
			expect(await page.raw.locator('.t-menu-wrap:not(.is-closed) .t-cal').count()).toBe(1);
			const [field, calendar] = [await page.rect('button#day'), await page.rect('.t-cal')];
			expect(field.top - calendar.bottom).toBeCloseTo(8, 0);
			expect([calendar.top >= 0, calendar.bottom <= 700, await whole(page)]).toEqual([true, true, true]);
		} finally {
			await page.close();
		}
	});
});

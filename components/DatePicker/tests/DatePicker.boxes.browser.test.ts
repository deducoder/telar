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

describe('the sheet under the calendar of a DatePicker', () => {
	const sheet = async (width = 1280, height = 800) => {
		const page = await openFixture('SheetDateFixture', { width, height });
		await page.raw.waitForSelector('button#day');
		await still(page.raw, '.t-sheet');
		return page;
	};
	const expanded = (page: FixturePage, id = 'day') => page.attribute(`button#${id}`, 'aria-expanded');

	it('stays as it is while the keys move, choose and close, and only the next Escape closes it', async () => {
		const page = await sheet();
		const day = () => page.raw.evaluate(() => (document.activeElement as HTMLElement).dataset.day ?? document.activeElement!.id);
		try {
			const before = await seen(page, '.t-sheet', '.t-sheet .body');
			await open(page);
			await page.raw.keyboard.press('ArrowRight');
			expect(await day()).toBe('2026-12-23');
			await page.raw.keyboard.press('PageDown');
			await page.raw.waitForFunction(() => (document.activeElement as HTMLElement).dataset.day === '2027-01-23');
			expect((await seen(page, '.t-sheet', '.t-sheet .body')).still).toEqual(before.still);
			await page.raw.keyboard.press('Escape');
			expect([await expanded(page), await day(), await page.raw.textContent('#closed')]).toEqual(['false', 'day', 'false']);
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => !!(document.activeElement as HTMLElement).dataset.day);
			await page.raw.keyboard.press('ArrowRight');
			await page.raw.keyboard.press('Enter');
			expect([await expanded(page), await day(), (await page.raw.textContent('button#day'))!.trim()]).toEqual(['false', 'day', '23 de diciembre de 2026']);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect(await page.raw.textContent('#closed')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('stays open with a touch in another place of it, and closes with one on its veil, as with a menu', async () => {
		const page = await sheet();
		try {
			await open(page);
			await page.raw.click('.t-sheet-head h4', { position: { x: 5, y: 5 }, force: true });
			await page.raw.waitForFunction(() => !document.querySelector('.t-cal'));
			expect(await page.raw.textContent('#closed')).toBe('false');
			await open(page);
			await page.raw.mouse.click(20, 700);
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect([await page.raw.textContent('#closed'), await page.raw.locator('.t-cal').count()]).toEqual(['true', 0]);
		} finally {
			await page.close();
		}
	});

	it('has the calendar over a section of it too, and Escape closes the calendar and not the section', async () => {
		const page = await sheet();
		try {
			await page.raw.click('#open-section');
			await page.raw.waitForSelector('button#inside');
			await still(page.raw, '.t-sheet');
			const place = () => page.raw.evaluate(() => [...document.querySelectorAll('.t-sheet, button#inside')].map((one) => JSON.stringify(one.getBoundingClientRect())));
			const before = await place();
			await page.raw.click('button#inside');
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
			expect(await place()).toEqual(before);
			const [field, calendar] = [await page.rect('button#inside'), await page.rect('.t-cal')];
			expect([calendar.top >= 0, calendar.bottom <= 800]).toEqual([true, true]);
			expect(field.top - calendar.bottom).toBeCloseTo(8, 1);
			await page.raw.keyboard.press('Escape');
			expect(await expanded(page, 'inside')).toBe('false');
			expect(await page.raw.textContent('.t-sheet-head h4')).toBe('Section');
		} finally {
			await page.close();
		}
	});

	it.each([
		['desktop', 1280, 800],
		['tablet', 768, 1024]
	])('takes the calendar with it when the product closes it, on a %s', async (_, width, height) => {
		const page = await sheet(width, height);
		try {
			await open(page);
			const drawn = await page.raw.evaluate(
				() =>
					new Promise<{ sheet: boolean; calendar: 'whole' | 'leaving' | undefined }[]>((done) => {
						const all: { sheet: boolean; calendar: 'whole' | 'leaving' | undefined }[] = [];
						const start = performance.now();
						document.querySelector<HTMLElement>('#close-sheet')!.click();
						requestAnimationFrame(function look() {
							const calendar = document.querySelector('.t-cal');
							all.push({ sheet: !!document.querySelector('.t-sheet'), calendar: calendar ? (calendar.parentElement!.classList.contains('is-closed') ? 'leaving' : 'whole') : undefined });
							if (performance.now() - start < 900) requestAnimationFrame(look);
							else done(all);
						});
					})
			);
			expect(drawn.at(-1)).toEqual({ sheet: false, calendar: undefined });
			expect(drawn.filter((one) => !one.sheet && one.calendar !== undefined)).toEqual([]);
			// It leaves from when the sheet does: it is not whole until the end and then gone at once
			expect(drawn.slice(1).filter((one) => one.calendar === 'whole')).toEqual([]);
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

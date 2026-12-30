import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = async (page: FixturePage) => {
	await page.raw.click('button#day');
	await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
};

/** What a person sees of the field and of its calendar in a window, and how the box that holds them is. */
const seen = (page: FixturePage, box: string, scrolls: string, id = 'day') =>
	page.raw.evaluate(
		([box, scrolls, id]) => {
			const place = (selector: string) => {
				const { left, top, right, bottom } = document.querySelector(selector)!.getBoundingClientRect();
				return { left, top, right, bottom };
			};
			const body = document.querySelector(scrolls)!;
			const [field, calendar] = [place(`button#${id}`), document.querySelector('.t-cal') && place('.t-cal')];
			const hit = (x: number, y: number, what: string) => !!document.elementFromPoint(x, y)?.closest(what);
			return {
				still: { box: place(box), field, scrollTop: body.scrollTop, scrollHeight: body.scrollHeight },
				fieldSeen: hit(field.right - 20, field.top + 4, `#${id}`) && hit(field.right - 20, field.bottom - 4, `#${id}`),
				calendar,
				// Its four corners, which nothing cuts or covers
				whole: !!calendar && [calendar.left + 20, calendar.right - 20].every((x) => [calendar.top + 4, calendar.bottom - 4].every((y) => hit(x, y, '.t-cal')))
			};
		},
		[box, scrolls, id]
	);

/** What is drawn in each frame from when `button` is pressed as the product does: whether `selector` is there, and its calendar. */
const leaving = (page: FixturePage, button: string, selector: string) =>
	page.raw.evaluate(
		([button, selector]) =>
			new Promise<{ layer: boolean; calendar: 'whole' | 'leaving' | undefined }[]>((done) => {
				const all: { layer: boolean; calendar: 'whole' | 'leaving' | undefined }[] = [];
				const start = performance.now();
				document.querySelector<HTMLElement>(button)!.click();
				requestAnimationFrame(function look() {
					const calendar = document.querySelector('.t-cal');
					all.push({ layer: !!document.querySelector(selector), calendar: calendar ? (calendar.parentElement!.classList.contains('is-closed') ? 'leaving' : 'whole') : undefined });
					if (performance.now() - start < 900) requestAnimationFrame(look);
					else done(all);
				});
			}),
		[button, selector]
	);

describe('the calendar of a DatePicker in a short sheet', () => {
	it.each([
		['1', 1280, 800],
		['2', 1280, 800],
		['3', 1440, 900],
		['2', 1024, 768]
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

	it('stays open with a touch in another place of it, and with one on its veil, which closes it the next time, as with a menu', async () => {
		const page = await sheet();
		try {
			await open(page);
			await page.raw.click('.t-sheet-head h4', { position: { x: 5, y: 5 }, force: true });
			await page.raw.waitForFunction(() => !document.querySelector('.t-cal'));
			expect(await page.raw.textContent('#closed')).toBe('false');
			await open(page);
			await page.raw.mouse.click(1260, 60);
			await page.raw.waitForFunction(() => !document.querySelector('.t-cal'));
			expect(await page.raw.textContent('#closed')).toBe('false');
			await page.raw.mouse.click(1260, 60);
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect([await page.raw.textContent('#closed'), await page.raw.locator('.t-cal').count()]).toEqual(['true', 0]);
		} finally {
			await page.close();
		}
	});

	it('has the calendar over a section of it too, and Escape closes the calendar and not the section', async () => {
		const page = await sheet(1280, 900);
		try {
			await page.raw.click('#open-section');
			await page.raw.waitForSelector('button#inside');
			await still(page.raw, '.t-sheet');
			const place = () => seen(page, '.t-sheet', '.t-sheet .body:has(#inside)', 'inside');
			const before = await place();
			await page.raw.click('button#inside');
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
			const after = await place();
			expect(after.still).toEqual(before.still);
			expect([after.fieldSeen, after.whole]).toEqual([true, true]);
			expect(after.calendar!.top - after.still.field.bottom).toBeCloseTo(8, 1);
			await page.raw.keyboard.press('Escape');
			expect(await expanded(page, 'inside')).toBe('false');
			expect(await page.raw.textContent('.t-sheet-head h4')).toBe('Section');
		} finally {
			await page.close();
		}
	});

	it('takes the calendar of a section with it when it goes back', async () => {
		const page = await sheet();
		try {
			await page.raw.click('#open-section');
			await page.raw.waitForSelector('button#inside');
			await still(page.raw, '.t-sheet');
			await page.raw.click('button#inside');
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
			const drawn = await leaving(page, '.t-sheet-head button[aria-label="Back"]', '.t-sheet');
			expect(drawn.at(-1)).toEqual({ layer: true, calendar: undefined });
			expect(drawn.slice(1).filter((one) => one.calendar === 'whole')).toEqual([]);
			expect(await page.raw.textContent('.t-sheet-head h4')).toBe('Title');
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
			const drawn = await leaving(page, '#close-sheet', '.t-sheet');
			expect(drawn.at(-1)).toEqual({ layer: false, calendar: undefined });
			expect(drawn.filter((one) => !one.layer && one.calendar !== undefined)).toEqual([]);
			// It leaves from when the sheet does: it is not whole until the end and then gone at once
			expect(drawn.slice(1).filter((one) => one.calendar === 'whole')).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

describe('the calendar of a DatePicker in another box', () => {
	it.each([
		['panel', '.t-sidepanel', '.t-sidepanel-body'],
		['wide', '.t-dialog', '.t-dialog-body'],
		['dialog', '.t-dialog', '.t-dialog-body']
	])('is over the %s, whole and next to its field, and moves nothing of it', async (box, selector, scrolls) => {
		const page = await openFixture('DateBoxFixture', { width: 1280, height: 900, props: { box } });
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

	// 378 of the calendar and 16 around it fit neither under the field nor over it
	it.each([
		['panel', '.t-sidepanel', '.t-sidepanel-body', 646, '5'],
		['wide', '.t-dialog', '.t-dialog-body', 650, '0'],
		['dialog', '.t-dialog', '.t-dialog-body', 800, '0']
	])('moves nothing of the %s either where it does not fit beside its field, and is whole', async (box, selector, scrolls, height, lines) => {
		const page = await openFixture('DateBoxFixture', { width: 1280, height, props: { box, lines } });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, selector);
			const before = await seen(page, selector, scrolls);
			const { field } = before.still;
			expect(Math.max(field.top, height - field.bottom)).toBeLessThan(378 + 16);
			await open(page);
			const after = await seen(page, selector, scrolls);
			expect(after.still).toEqual(before.still);
			expect(after.whole).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([
		['panel', '.t-sidepanel'],
		['wide', '.t-dialog'],
		['dialog', '.t-dialog']
	])('leaves with the %s that the product closes', async (box, selector) => {
		const page = await openFixture('DateBoxFixture', { width: 1280, height: 900, props: { box } });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, selector);
			await open(page);
			const drawn = await leaving(page, '#close-box', selector);
			expect(drawn.at(-1)).toEqual({ layer: false, calendar: undefined });
			expect(drawn.filter((one) => !one.layer && one.calendar !== undefined)).toEqual([]);
			expect(drawn.slice(1).filter((one) => one.calendar === 'whole')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('is over what covers a box that is only fixed, where nothing scrolls or clips', async () => {
		const page = await openFixture('DateBoxFixture', { width: 1280, height: 800, props: { box: 'fixed' } });
		try {
			await page.raw.waitForSelector('button#day');
			await open(page);
			const after = await seen(page, '#box', '#box');
			const cover = await page.rect('#cover');
			expect([cover.top < after.calendar!.bottom, cover.bottom > after.calendar!.bottom]).toEqual([true, true]);
			expect(after.whole).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([
		['from the right edge of its field', 1280, (field: number) => [field - 340, field]],
		['16 from each side of a narrow window', 320, () => [16, 304]]
	])('goes %s when it would leave by the side', async (_, width, sides) => {
		const page = await openFixture('DateBoxFixture', { width, height: 800, props: { box: 'fixed' } });
		try {
			await page.raw.waitForSelector('button#day');
			await open(page);
			const { left, right } = await page.rect('.t-cal');
			expect([left, right]).toEqual(sides((await page.rect('button#day')).right));
		} finally {
			await page.close();
		}
	});

	it('has the room of the whole window in a dialog: a bar of the page under its veil takes nothing', async () => {
		const page = await openFixture('DateBoxFixture', { width: 1280, height: 980, props: { box: 'dialog', bar: 'yes' } });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-dialog');
			await open(page);
			const [field, calendar, bar] = [await page.rect('button#day'), await page.rect('.t-cal'), await page.rect('.t-tabbar')];
			// With the bar as its floor, it would not fit under its field
			expect(bar.top - field.bottom).toBeLessThan(378 + 16);
			expect(calendar.top - field.bottom).toBeCloseTo(8, 1);
		} finally {
			await page.close();
		}
	});
});

describe('the calendar of a DatePicker in a browser without a top layer', () => {
	it.each([
		[1280, 800],
		[768, 1024]
	])('stays in its sheet, which scrolls to all of it, and chooses a day, at %i by %i', async (width, height) => {
		const page = await openFixture('SheetDateFixture', {
			width,
			height,
			prepare: (page) => page.addInitScript(() => void delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover)
		});
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			await open(page);
			expect(await page.attribute('.t-menu-wrap', 'popover')).toBe(null);
			const reached = await page.raw.evaluate(() => {
				const days = [...document.querySelectorAll<HTMLElement>('.t-cal-days [role="row"] button')];
				return [days[0], days.at(-1)!].map((day) => {
					day.scrollIntoView({ block: 'nearest', behavior: 'instant' });
					const { x, y, width, height } = day.getBoundingClientRect();
					return day.contains(document.elementFromPoint(x + width / 2, y + height / 2));
				});
			});
			expect(reached).toEqual([true, true]);
			await page.raw.click('.t-cal button[data-day="2026-12-30"]');
			expect((await page.raw.textContent('button#day'))!.trim()).toBe('30 de diciembre de 2026');
			expect(await page.attribute('button#day', 'aria-expanded')).toBe('false');
		} finally {
			await page.close();
		}
	});
});

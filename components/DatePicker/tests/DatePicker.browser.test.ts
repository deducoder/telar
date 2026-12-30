import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type Box, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** What is under the middle of the field. */
const under = () => {
	const { x, y, width, height } = document.querySelector('.t-affix')!.getBoundingClientRect();
	const at = document.elementFromPoint(x + width / 2, y + height / 2) as HTMLInputElement;
	return `${at.localName} ${at.type}`;
};

describe('DatePicker on a phone', () => {
	it('gives a real touch whole to the field of the device, which keeps the focus, and opens nothing of Telar', async () => {
		const page = await openFixture('DatePickerFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.evaluate(() => {
				const heard: string[] = ((window as unknown as { heard: string[] }).heard = []);
				// Heard last, once everything of the page has had its say
				for (const type of ['pointerdown', 'touchstart', 'touchend', 'click']) {
					window.addEventListener(type, (event) => heard.push(`${type} ${(event.target as HTMLInputElement).type} ${event.defaultPrevented}`));
				}
			});
			await page.raw.tap('.t-affix');
			await page.raw.waitForFunction(() => (window as unknown as { heard: string[] }).heard.some((one) => one.startsWith('click')));
			expect(await page.raw.evaluate(() => (window as unknown as { heard: string[] }).heard)).toEqual(['pointerdown date false', 'touchstart date false', 'touchend date false', 'click date false']);
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLInputElement).type)).toBe('date');
			await page.raw.waitForTimeout(400);
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it.each([
		[390, 844],
		[844, 390]
	])('leaves the touch to the field of the device at %i by %i, and draws no calendar of Telar', async (width, height) => {
		const page = await openFixture('DatePickerFixture', { width, height, touch: true });
		try {
			expect(await page.raw.evaluate(under)).toBe('input date');
			await page.raw.locator('#day').fill('2027-03-05');
			expect(await page.raw.textContent('#value')).toBe('2027-03-05');
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
			expect((await page.rect('#day')).height).toBe(48);
		} finally {
			await page.close();
		}
	});
});

const dialog = '[role="dialog"]';
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
/** Every edge of a box, to the pixel. */
const edges = ({ top, right, bottom, left }: Box) => [top, right, bottom, left].map(Math.round);

describe('DatePicker on a tablet and a computer', () => {
	it.each([
		[768, 1024, true],
		[744, 1133, true],
		[1280, 800, false]
	])('shows its calendar over the content at %i by %i, 8 from its field and from its left edge, and moves nothing', async (width, height, touch) => {
		const page = await openFixture('DatePickerFixture', { width, height, touch });
		try {
			await page.raw.waitForSelector('button#day');
			expect((await page.rect('button#day')).height).toBe(touch ? 48 : 40);
			expect(await page.raw.textContent('button#day')).toBe('22 de diciembre de 2026');
			const before = edges(await page.rect('#after'));
			if (touch) await page.raw.tap('#day');
			else await page.raw.click('#day');
			await shown(page);
			const [field, calendar] = [await page.rect('#day'), await page.rect(dialog)];
			expect([calendar.top - field.bottom, calendar.left - field.left, calendar.width]).toEqual([8, 0, 340]);
			expect(edges(await page.rect('#after'))).toEqual(before);
			// It is over what follows the field
			expect(await page.raw.evaluate(() => {
				const { x, y } = document.querySelector('#after')!.getBoundingClientRect();
				return !!document.elementFromPoint(x + 20, y + 10)!.closest('[role="dialog"]');
			})).toBe(true);
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLElement).dataset.day)).toBe('2026-12-22');
		} finally {
			await page.close();
		}
	});

	it('opens over its field when it does not fit under it, and at the side where it fits', async () => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 800, props: { top: '560', left: '1000', wide: '240' } });
		try {
			await page.raw.click('button#day');
			await shown(page);
			const [field, calendar] = [await page.rect('#day'), await page.rect(dialog)];
			expect([field.top - calendar.bottom, field.right - calendar.right].map(Math.round)).toEqual([8, 0]);
		} finally {
			await page.close();
		}
	});

	it('moves nothing of the page when it opens over its field', async () => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 700, props: { top: '560' } });
		const place = () =>
			page.raw.evaluate(() => {
				const { scrollY, scrollX } = window;
				return { after: document.querySelector('#after')!.getBoundingClientRect().toJSON(), scroll: [scrollX, scrollY, document.documentElement.scrollHeight] };
			});
		try {
			const before = await place();
			// The page has somewhere to scroll to
			expect(before.scroll[2]).toBeGreaterThan(700);
			await page.raw.click('button#day');
			await shown(page);
			expect((await page.rect('#day')).top - (await page.rect(dialog)).bottom).toBeCloseTo(8, 1);
			expect(await place()).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('stays 16 inside a narrow window, and whole in it when neither side has room', async () => {
		const page = await openFixture('DatePickerFixture', { width: 320, height: 420, props: { top: '100', left: '30', wide: '230' } });
		try {
			await page.raw.click('button#day');
			await shown(page);
			const calendar = await page.rect(dialog);
			expect([calendar.left, calendar.right]).toEqual([16, 304]);
			expect([calendar.top >= 0, calendar.bottom <= 420]).toEqual([true, true]);
		} finally {
			await page.close();
		}
	});

	it('closes with Escape and gives the focus back, with a touch out of it, and with Tab goes on to what follows', async () => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 800 });
		const focused = () => page.raw.evaluate(() => document.activeElement!.id);
		const closed = () => page.raw.waitForSelector('button#day[aria-expanded="false"]');
		try {
			await page.raw.click('button#day');
			await shown(page);
			await page.raw.keyboard.press('Escape');
			await closed();
			expect(await focused()).toBe('day');
			await page.raw.keyboard.press('Enter');
			await shown(page);
			await page.raw.mouse.click(900, 700);
			await closed();
			// Closed, it does not make the page longer
			await page.raw.waitForFunction(() => !document.querySelector('.t-cal'));
			await page.raw.click('button#day');
			await shown(page);
			await page.raw.keyboard.press('Tab');
			await closed();
			expect(await focused()).toBe('next');
		} finally {
			await page.close();
		}
	});
});

describe('a DatePicker narrower than its day', () => {
	it('shows it in one line that ends in «…» where the text of a field does', async () => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 800, props: { wide: '160' } });
		try {
			const read = await page.raw.evaluate(() => {
				const field = document.querySelector('button#day')!;
				const text = field.querySelector('span')!;
				const { right, height } = field.getBoundingClientRect();
				const { overflowX, textOverflow } = getComputedStyle(text);
				return { height, cut: text.scrollWidth > text.clientWidth, room: Math.round(right - text.getBoundingClientRect().right), line: text.clientHeight, overflowX, textOverflow, ofField: getComputedStyle(field).textOverflow };
			});
			// 1 of its border and 16 of its padding, as in t-input
			expect(read).toEqual({ height: 40, cut: true, room: 17, line: 22, overflowX: 'hidden', textOverflow: 'ellipsis', ofField: 'clip' });
		} finally {
			await page.close();
		}
	});
});

describe('a press inside the calendar of a DatePicker', () => {
	// Safari gives the focus to no button that is pressed: it goes to what holds it, or to the page, as here between two buttons
	it('that lands on no button keeps it open, and Escape still closes it', async () => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 800 });
		try {
			await page.raw.click('button#day');
			await shown(page);
			const week = await page.rect('.t-cal-week');
			await page.raw.mouse.click(week.left + 20, week.top + 10);
			await page.raw.waitForTimeout(400);
			expect(await page.attribute('button#day', 'aria-expanded')).toBe('true');
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForSelector('button#day[aria-expanded="false"]');
		} finally {
			await page.close();
		}
	});
});

describe('DatePicker with the keyboard', () => {
	it('opens, moves and chooses, with the ring on the day that has the focus', async () => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector('button#day');
			await page.raw.locator('button#day').focus();
			await page.raw.keyboard.press('Enter');
			await shown(page);
			for (const key of ['ArrowDown', 'ArrowLeft']) await page.raw.keyboard.press(key);
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLElement).dataset.day)).toBe('2026-12-28');
			expect((await page.style('[data-day="2026-12-28"] > span', ['outlineStyle'])).outlineStyle).toBe('solid');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForSelector('button#day[aria-expanded="false"]');
			expect(await page.raw.textContent('#value')).toBe('2026-12-28');
		} finally {
			await page.close();
		}
	});
});

describe('DatePicker inside a sheet', () => {
	it('has its calendar in sight, and Escape closes only the calendar', async () => {
		const page = await openFixture('SheetDateFixture', { width: 768, height: 1024 });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			await page.raw.click('button#day');
			await shown(page);
			const [calendar, sheet] = [await page.rect('[role="dialog"].t-cal'), await page.rect('.t-sheet')];
			expect(calendar.bottom).toBeLessThanOrEqual(sheet.bottom);
			expect(calendar.top).toBeGreaterThanOrEqual(sheet.top);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForSelector('button#day[aria-expanded="false"]');
			expect(await page.raw.locator('#closed').textContent()).toBe('false');
		} finally {
			await page.close();
		}
	});
});

describe('the form of a DatePicker', () => {
	const said = (page: FixturePage, form: string) => page.raw.locator(`${form} [role="status"]`).first().innerText();

	it.each([
		['a computer', 1280, 800, false],
		['a phone', 390, 844, true]
	])('is not sent with a day out of its limits on %s: it says why in its place and the focus goes to the first one', async (_, width, height, touch) => {
		const page = await openFixture('DateFormFixture', { width, height, touch });
		const press = (selector: string) => (touch ? page.raw.tap(selector) : page.raw.click(selector));
		try {
			if (!touch) await page.raw.waitForSelector('button#start');
			await press('#one [type="submit"]');
			expect(await said(page, '#one')).toBe('Desde el 10 de diciembre.');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('start');
			await page.raw.waitForFunction(() => document.querySelector('#refused')!.textContent === 'start-field true|end-field true');
			expect(await page.raw.textContent('#sent')).toBe('');
			await press('#two [type="submit"]');
			expect(await page.raw.textContent('#sent')).toBe('two 2026-12-15');
		} finally {
			await page.close();
		}
	});

	it('is not sent without a day that is required: on a computer the field says it in the words of the browser', async () => {
		const page = await openFixture('DateFormFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector('button#must');
			await page.raw.click('#three [type="submit"]');
			expect(await said(page, '#three')).not.toBe('');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('must');
			await page.raw.click('button#must');
			await shown(page);
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForSelector('button#must[aria-expanded="false"]');
			expect(await said(page, '#three')).toBe('');
			await page.raw.click('#three [type="submit"]');
			expect(await page.raw.textContent('#sent')).toMatch(/^three \d{4}-\d{2}-\d{2}$/);
		} finally {
			await page.close();
		}
	});
});

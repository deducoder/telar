import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Opens the calendar and waits until it is still, with the focus on its day. */
const open = async (page: FixturePage) => {
	await page.raw.waitForSelector('button#day');
	await page.raw.click('button#day');
	await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed) > .t-cal')?.parentElement!.getAnimations().length === 0 && !!(document.activeElement as HTMLElement).dataset.day);
};
const closed = (page: FixturePage) => page.raw.waitForSelector('button#day[aria-expanded="false"]', { timeout: 3000 });
const value = (page: FixturePage) => page.raw.textContent('#value');
const title = async (page: FixturePage) => (await page.raw.textContent('.t-cal-title'))!.trim();

describe('a calendar whose month is still leaving', () => {
	/** What leaves waits: there is always time for the next key. */
	const hold = (page: FixturePage) =>
		page.raw.evaluate(() => {
			const animate = Element.prototype.animate;
			Element.prototype.animate = function (frames, options) {
				const one = animate.call(this, frames, options);
				if ((options as KeyframeAnimationOptions).fill === 'forwards') one.pause();
				return one;
			};
		});

	it.each([
		['ArrowRight', '2027-01-01'],
		['PageDown', '2027-01-31'],
		['Shift+PageUp', '2025-12-31']
	])('chooses with Enter the day %s asked for, not the one it was on', async (key, wanted) => {
		const page = await openFixture('DateStateFixture', { width: 1280, height: 800, props: { value: '2026-12-31' } });
		try {
			await open(page);
			await hold(page);
			await page.raw.keyboard.press(key);
			await page.raw.keyboard.press('Enter');
			await closed(page);
			expect(await value(page)).toBe(wanted);
		} finally {
			await page.close();
		}
	});

	it('takes no touch on a day that is leaving, and Enter on the years goes to the one that was asked for', async () => {
		const page = await openFixture('DateStateFixture', { width: 1280, height: 800 });
		try {
			await open(page);
			await hold(page);
			await page.raw.keyboard.press('PageDown');
			await page.raw.locator('[data-day="2026-12-08"]').click({ force: true });
			expect([await value(page), await page.attribute('button#day', 'aria-expanded')]).toEqual(['2026-12-22', 'true']);
			await page.raw.keyboard.press('Escape');
			await closed(page);
			await open(page);
			await page.raw.click('.t-cal-title');
			// Asked again on the way, it is there at once
			await page.raw.evaluate(() => document.querySelector('.t-cal')!.getAnimations({ subtree: true }).forEach((one) => one.finish()));
			await page.raw.locator('.t-cal-choices button.is-on').waitFor();
			await page.raw.waitForFunction(() => document.querySelector('.t-cal')!.getAnimations({ subtree: true }).every((one) => one instanceof CSSTransition));
			await page.raw.locator('.t-cal-choices button.is-on').focus();
			await page.raw.keyboard.press('PageDown');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => document.querySelector('.t-cal-title')!.textContent!.trim() === '2046', undefined, { timeout: 3000 });
		} finally {
			await page.close();
		}
	});
});

describe('a DatePicker whose product changes it while its calendar is open', () => {
	const set = (page: FixturePage, next: object) => page.raw.evaluate((next) => (window as unknown as { set: (next: object) => void }).set(next), next);

	it('goes to the month of the new day, which Enter chooses', async () => {
		const page = await openFixture('DateStateFixture', { width: 1280, height: 800 });
		try {
			await open(page);
			await set(page, { value: '2031-05-05' });
			expect(await title(page)).toBe('Mayo 2031');
			expect(await page.raw.getAttribute('.t-cal [aria-selected="true"] button', 'data-day')).toBe('2031-05-05');
			await page.raw.keyboard.press('Enter');
			await closed(page);
			expect(await value(page)).toBe('2031-05-05');
		} finally {
			await page.close();
		}
	});

	it('closes and takes no day when it can no longer change', async () => {
		const page = await openFixture('DateStateFixture', { width: 1280, height: 800 });
		try {
			await open(page);
			await set(page, { disabled: true });
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('[data-day="2026-12-08"]')?.click());
			expect(await value(page)).toBe('2026-12-22');
			await closed(page);
			await page.raw.waitForFunction(() => !document.querySelector('.t-cal'), undefined, { timeout: 3000 });
			await set(page, { disabled: false });
			expect(await page.attribute('button#day', 'aria-expanded')).toBe('false');
		} finally {
			await page.close();
		}
	});
});

describe('a press out of the calendar of a DatePicker', () => {
	it('reaches what it presses, without moving the page, when its field is out of sight', async () => {
		const page = await openFixture('DateStateFixture', { width: 1280, height: 800 });
		try {
			await open(page);
			await page.raw.evaluate(() => window.scrollTo(0, 900));
			await page.raw.click('#far');
			expect(await page.raw.textContent('#touched')).toBe('1');
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(900);
			await closed(page);
		} finally {
			await page.close();
		}
	});

	it('on the name of its field closes it, as its button does, and leaves the focus in the field', async () => {
		const page = await openFixture('DateStateFixture', { width: 1280, height: 800 });
		try {
			await open(page);
			await page.raw.click('label[for="day"]');
			await page.raw.waitForTimeout(400);
			expect(await page.attribute('button#day', 'aria-expanded')).toBe('false');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('day');
			await page.raw.click('label[for="day"]');
			expect(await page.attribute('button#day', 'aria-expanded')).toBe('true');
		} finally {
			await page.close();
		}
	});
});

describe('a DatePicker whose window changes while its calendar is open', () => {
	it('keeps the calendar inside a narrower window', async () => {
		const page = await openFixture('DatePickerFixture', { width: 1280, height: 800, props: { left: '300' } });
		try {
			await open(page);
			await page.raw.setViewportSize({ width: 665, height: 800 });
			const inside = async () => {
				const box = await page.rect('.t-cal');
				return [box.right <= 665 - 16, box.left >= 16];
			};
			await expect.poll(inside, { timeout: 5000 }).toEqual([true, true]);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('does not open it again by itself after being the size of a phone', async () => {
		const page = await openFixture('DateStateFixture', { width: 768, height: 1024, touch: true });
		try {
			await open(page);
			// WebKit lays the page out in a narrower window only from the second change
			for (const height of [843, 844]) await page.raw.setViewportSize({ width: 390, height });
			await page.raw.waitForSelector('input#day');
			expect(await page.raw.locator('.t-cal').count()).toBe(0);
			await page.raw.setViewportSize({ width: 768, height: 1024 });
			await page.raw.waitForSelector('button#day');
			await page.raw.waitForTimeout(300);
			expect(await page.attribute('button#day', 'aria-expanded')).toBe('false');
			expect(await page.raw.locator('.t-cal').count()).toBe(0);
		} finally {
			await page.close();
		}
	});
});

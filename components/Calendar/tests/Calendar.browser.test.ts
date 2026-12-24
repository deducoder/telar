import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('the days of a Calendar', () => {
	it('are 44 high in a calendar of 340, and the ones of the months next to it are gray', async () => {
		const page = await openFixture('CalendarFixture', { width: 768, height: 1024 });
		try {
			const calendar = await page.rect('.t-cal');
			expect([calendar.width, calendar.height]).toEqual([340, 378]);
			const day = await page.rect('[data-day="2026-12-09"]');
			expect([day.width, day.height]).toEqual([46, 44]);
			const muted = await page.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.color = 'var(--text-muted)';
				return getComputedStyle(probe).color;
			});
			const color = async (one: string) => (await page.style(`[data-day="${one}"]`, ['color'])).color;
			expect([await color('2026-11-30'), await color('2027-01-01')]).toEqual([muted, muted]);
			expect(await color('2026-12-09')).not.toBe(muted);
		} finally {
			await page.close();
		}
	});
});

describe('the years and the months of a Calendar', () => {
	const sizes = (page: FixturePage) =>
		page.evaluate(() => ({
			calendar: document.querySelector('.t-cal')!.getBoundingClientRect().height,
			body: document.querySelector('.t-cal-body')!.getBoundingClientRect().height,
			grid: document.querySelector('.t-cal-body [role="grid"]')!.getBoundingClientRect().height,
			drawn: [...new Set([...document.querySelectorAll('.t-cal-body [role="gridcell"] button > span')].map((one) => one.getBoundingClientRect()).map((one) => `${one.width.toFixed(1)}x${one.height.toFixed(1)}`))],
			touched: Math.min(...[...document.querySelectorAll('.t-cal-body [role="gridcell"] button')].map((one) => one.getBoundingClientRect().height)),
			cut: [...document.querySelectorAll('.t-cal-body [role="gridcell"] button > span')].filter((one) => {
				const text = document.createRange();
				text.selectNodeContents(one);
				return text.getBoundingClientRect().width > one.getBoundingClientRect().width;
			}).length
		}));

	it.each([
		[1280, '99.3x40.0'],
		[320, '90.0x40.0']
	])('take the height of the six weeks at %i, with every button of a grid of one size and no name out of its own', async (width, month) => {
		const page = await openFixture('CalendarFixture', { width, height: 800 });
		try {
			const days = await sizes(page);
			expect([days.calendar, days.body, days.grid]).toEqual([378, 316, 316]);
			await page.raw.click('.t-cal-title');
			await page.raw.waitForFunction(() => document.querySelectorAll('[role="gridcell"]').length === 20);
			expect(await sizes(page)).toMatchObject({ calendar: 378, body: 316, grid: 316, drawn: ['64.0x40.0'], cut: 0 });
			await page.raw.locator('.t-cal-body button', { hasText: '2028' }).click();
			await page.raw.waitForFunction(() => document.querySelectorAll('[role="gridcell"]').length === 12);
			const months = await sizes(page);
			expect(months).toMatchObject({ calendar: 378, body: 316, grid: 316, drawn: [month], cut: 0 });
			expect(months.touched).toBeGreaterThanOrEqual(44);
		} finally {
			await page.close();
		}
	});
});

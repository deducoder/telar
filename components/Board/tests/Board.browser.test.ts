import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const noScroll = (page: Awaited<ReturnType<typeof openFixture>>, width: number) =>
	page.evaluate(() => document.documentElement.scrollWidth).then((w) => expect(w).toBeLessThanOrEqual(width));

for (const theme of behaviorThemes) {
	describe(`Board (${theme})`, () => {
		it('shares the width in three columns of 365 at 1440', async () => {
			const page = await openFixture('BoardFixture', { theme, width: 1440, height: 900 });
			try {
				const widths = await page.evaluate(() => Array.from(document.querySelectorAll('.t-board-col')).map((c) => Math.round(c.getBoundingClientRect().width)));
				expect(widths).toEqual([365, 365, 365]);
				await noScroll(page, 1440);
			} finally {
				await page.close();
			}
		});

		it('narrows them to 283 with the panel open and keeps the three', async () => {
			const page = await openFixture('BoardFixture', { theme, width: 1440, height: 900, props: { panel: '1' } });
			try {
				const widths = await page.evaluate(() => Array.from(document.querySelectorAll('.t-board-col')).map((c) => Math.round(c.getBoundingClientRect().width)));
				expect(widths).toEqual([283, 283, 283]);
				await noScroll(page, 1440);
			} finally {
				await page.close();
			}
		});

		it('shows one column and the segmented control at 1024 with the panel open, and no horizontal scroll', async () => {
			const page = await openFixture('BoardFixture', { theme, width: 1024, height: 800, props: { panel: '1' } });
			try {
				expect(await page.evaluate(() => document.querySelectorAll('.t-board-col').length)).toBe(1);
				expect(await page.evaluate(() => document.querySelector('.t-board')!.classList.contains('t-board--one'))).toBe(true);
				expect(await page.evaluate(() => document.querySelectorAll('.t-seg > button').length)).toBe(3);
				expect(await page.evaluate(() => document.querySelector('.t-seg [aria-checked="true"]')?.textContent)).toBe('New · 3');
				await noScroll(page, 1024);
			} finally {
				await page.close();
			}
		});

		it('shows the column that the person picks in the segmented control', async () => {
			const page = await openFixture('BoardFixture', { theme, width: 1024, height: 800, props: { panel: '1' } });
			try {
				await page.raw.click('.t-seg >> text=Doing · 2');
				await page.raw.waitForSelector('[data-col="doing"]');
				expect(await page.evaluate(() => document.querySelectorAll('[data-col="new"]').length)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('shows one column on a tablet and three where three of 280 fit', async () => {
			const tablet = await openFixture('BoardFixture', { theme, width: 820, height: 1000, props: { shell: '0' } });
			const wide = await openFixture('BoardFixture', { theme, width: 960, height: 800, props: { shell: '0' } });
			try {
				expect(await tablet.evaluate(() => document.querySelectorAll('.t-board-col').length)).toBe(1);
				expect(await wide.evaluate(() => document.querySelectorAll('.t-board-col').length)).toBe(3);
				await noScroll(tablet, 820);
				await noScroll(wide, 960);
			} finally {
				await tablet.close();
				await wide.close();
			}
		});
	});
}

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of ['light', 'dark']) {
	describe(`SidePanel confirmation (${theme})`, () => {
		it('opens the confirmation over the panel, which stays complete', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900 });
			try {
				const before = await page.rect('.t-sidepanel');
				await page.raw.click('[aria-label="Options"]');
				await page.raw.waitForSelector('[role="alertdialog"]');
				expect(await page.evaluate(() => document.querySelectorAll('.t-dialog').length)).toBe(1);
				expect(await page.rect('.t-sidepanel')).toEqual(before);
			} finally {
				await page.close();
			}
		});

		it('replaces the view dialog under the same veil and brings it back as it was', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900, props: { view: 'dialog' } });
			try {
				const before = await page.rect('.t-dialog--view');
				await page.raw.click('.t-dialog--view [aria-label="Options"]');
				await page.raw.waitForSelector('[role="alertdialog"]');
				expect(await page.evaluate(() => document.querySelectorAll('.t-dialog').length)).toBe(1);
				expect(await page.evaluate(() => document.querySelectorAll('.t-veil').length)).toBe(1);
				expect(await page.evaluate(() => document.querySelector('.t-dialog--view') === null)).toBe(true);
				expect(await page.evaluate(() => document.activeElement?.textContent)).toBe('Back');
				await page.raw.click('.t-dialog >> text=Back');
				await page.raw.waitForSelector('.t-dialog--view');
				await page.raw.waitForTimeout(300);
				expect(await page.rect('.t-dialog--view')).toEqual(before);
				expect(await page.evaluate(() => document.querySelectorAll('.t-dialog').length)).toBe(1);
			} finally {
				await page.close();
			}
		});
	});
}

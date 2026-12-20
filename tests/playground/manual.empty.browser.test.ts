import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the empty state in the manual', () => {
	it('shows an empty list with its action in a tab screen, and the same screen on a short phone', async () => {
		const page = await openManual('components/feedback', { width: 1440, height: 900 });
		try {
			const section = page.raw.locator('section[data-section="empty-state"]');
			expect(await section.locator('[data-stage] .t-screen .t-screen-body > .t-empty:last-child .t-btn--primary').count()).toBe(1);
			expect(await section.locator('[data-stage] .t-screen .t-tabbar').count()).toBe(1);
			const phone = section.locator('iframe[src*="fixture=ManualScreen"][src*="screen=empty"]');
			expect(await phone.count()).toBe(1);
			expect(await phone.evaluate((frame) => [frame.style.width, frame.style.height])).toEqual(['375px', '548px']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the short phone of the manual compact: no icon, and the button in view above the tab bar', async () => {
		const page = await openFixture('ManualScreen', { width: 375, height: 548, touch: true, props: { screen: 'empty' } });
		try {
			expect((await page.style('.t-empty > .t-ico', ['display'])).display).toBe('none');
			expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(548);
			const button = await page.rect('.t-empty .t-btn--primary');
			const bar = await page.rect('.t-tabbar-wrap');
			expect(bar.top - button.bottom).toBeGreaterThanOrEqual(24);
		} finally {
			await page.close();
		}
	}, 60000);
});

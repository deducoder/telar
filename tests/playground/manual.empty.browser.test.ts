import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../browser/harness';

afterAll(closeHarness);

describe('the empty state of a tab screen', () => {
	it('is compact on a short phone: no icon, and the button in view above the tab bar', async () => {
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

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of ['light', 'dark']) {
	describe(`Toast with Deshacer (${theme})`, () => {
		it('draws the action as an underlined text button with the rule of 07 Feedback', async () => {
			const page = await openFixture('ToastFixture', { theme, width: 360, height: 400 });
			try {
				await page.raw.waitForSelector('.t-toast button');
				const undo = await page.style('.t-toast button', ['paddingLeft', 'paddingRight', 'marginRight', 'textDecorationLine', 'textDecorationThickness', 'textUnderlineOffset']);
				expect(undo).toEqual({
					paddingLeft: '12px',
					paddingRight: '12px',
					marginRight: '-12px',
					textDecorationLine: 'underline',
					textDecorationThickness: '1px',
					textUnderlineOffset: '4px'
				});
				expect(await page.raw.locator('.t-toast button.t-btn.t-btn--text').count()).toBe(1);
				expect(Math.round((await page.rect('.t-toast button')).height)).toBe(44);
			} finally {
				await page.close();
			}
		});
	});
}

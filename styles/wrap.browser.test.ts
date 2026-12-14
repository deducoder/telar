import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`long words in a two-line row and the footer (${theme})`, () => {
		it('wraps them anywhere, so the screen does not widen', async () => {
			const page = await openFixture('WrapFixture', { theme, width: 360, height: 760 });
			try {
				for (const selector of ['#small', '#brand', '#about', '#rights']) {
					expect((await page.style(selector, ['overflowWrap'])).overflowWrap, selector).toBe('anywhere');
				}
				const widest = await page.evaluate(() => document.documentElement.scrollWidth);
				expect(widest).toBeLessThanOrEqual(360);
				for (const selector of ['#row', '#foot', '#rights']) {
					const box = await page.rect(selector);
					expect(box.right, selector).toBeLessThanOrEqual(360);
				}
			} finally {
				await page.close();
			}
		});
	});
}

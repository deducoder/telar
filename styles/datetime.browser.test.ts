import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// Safari on iPhone itself cannot be driven from here; these checks hold the rules that make its fields be drawn like any
// other input, and that a field measures the same as a text input (52) in the engine the tests do have.
for (const theme of behaviorThemes) {
	describe(`date and time fields (${theme})`, () => {
		it('measures the same as a text input and draws its value at the left of the line', async () => {
			const page = await openFixture('DateFixture', { theme, width: 360, height: 760 });
			try {
				const text = await page.rect('#text');
				for (const selector of ['#date', '#from', '#to']) {
					const box = await page.rect(selector);
					expect(Math.round(box.height), selector).toBe(Math.round(text.height));
					const style = await page.style(selector, ['display', 'alignItems', 'textAlign', 'maxWidth']);
					expect(style, selector).toMatchObject({ display: 'flex', alignItems: 'center', textAlign: 'left' });
				}
				expect(Math.round(text.height)).toBe(52);
				expect((await page.style('#from', ['maxWidth'])).maxWidth).toBe('100%');
			} finally {
				await page.close();
			}
		});
	});
}

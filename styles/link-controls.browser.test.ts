import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`an icon button and a pill that are links (${theme})`, () => {
		for (const selector of ['#icon', '#pill']) {
			it(`${selector} has no underline at rest, under the pointer or with the focus`, async () => {
				const page = await openFixture('LinkControlsFixture', { theme, width: 390, height: 300 });
				try {
					const line = async () => (await page.style(selector, ['textDecorationLine'])).textDecorationLine;
					expect(await line()).toBe('none');
					await page.raw.hover(selector);
					expect(await line()).toBe('none');
					await page.raw.focus(selector);
					expect(await line()).toBe('none');
				} finally {
					await page.close();
				}
			});
		}
	});
}

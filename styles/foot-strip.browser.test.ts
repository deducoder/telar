import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe.each(behaviorThemes)('footer strip links at 390 (%s)', (theme) => {
	it('wrap onto another line instead of widening the page', async () => {
		const page = await openFixture('FootStripFixture', { theme, width: 390 });
		try {
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
			const tops = await page.evaluate(() => [...document.querySelectorAll('#links a')].map((a) => Math.round(a.getBoundingClientRect().top)));
			expect(new Set(tops).size).toBeGreaterThan(1);
		} finally {
			await page.close();
		}
	});

	it('keeps 4 between lines and 16 between links', async () => {
		const page = await openFixture('FootStripFixture', { theme, width: 390 });
		try {
			expect(await page.style('#links', ['flexWrap', 'rowGap', 'columnGap'])).toEqual({ flexWrap: 'wrap', rowGap: '4px', columnGap: '16px' });
		} finally {
			await page.close();
		}
	});
});

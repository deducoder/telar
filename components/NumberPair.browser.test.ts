import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('NumberPair in a real browser', () => {
	for (const theme of ['light', 'dark'] as const) {
		it(`draws two steppers of the same width with 8 between them, and the help follows the values (${theme})`, async () => {
			const page = await openFixture('NumberPairFixture', { theme });
			try {
				const one = await page.rect('.t-pair > .t-field:nth-child(1)');
				const two = await page.rect('.t-pair > .t-field:nth-child(2)');
				expect(Math.abs(one.width - two.width)).toBeLessThan(0.5);
				expect(Math.round(two.left - one.right)).toBe(8);
				expect((await page.raw.locator('.t-pair + .t-help').textContent())?.trim()).toBe('Paga 2 de cada 3.');
				await page.raw.locator('.t-pair > .t-field:nth-child(2) button[aria-label="Más"]').click();
				expect((await page.raw.locator('.t-pair + .t-help').textContent())?.trim()).toBe('Paga 3 de cada 3.');
				expect(await page.raw.locator('.t-pair > .t-field:nth-child(2) button[aria-label="Más"]').isDisabled()).toBe(true);
				await page.raw.locator('.t-pair > .t-field:nth-child(1) button[aria-label="Menos"]').click();
				expect((await page.raw.locator('.t-pair + .t-help').textContent())?.trim()).toBe('Paga 2 de cada 2.');
			} finally {
				await page.close();
			}
		});
	}
});

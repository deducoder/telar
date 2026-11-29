import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('NumberPair in a real browser', () => {
	for (const theme of behaviorThemes) {
		it(`draws two steppers of the same width with 8 between them, and the help follows the values (${theme})`, async () => {
			const page = await openFixture('NumberPairFixture', { theme });
			try {
				const one = await page.rect('.t-pair > .t-field:nth-child(1)');
				const two = await page.rect('.t-pair > .t-field:nth-child(2)');
				expect(Math.abs(one.width - two.width)).toBeLessThan(0.5);
				expect(Math.round(two.left - one.right)).toBe(8);
				const help = () => page.raw.locator('.t-pair + .t-help').textContent().then((text) => text?.trim());
				expect(await help()).toBe('Paga 2 de cada 3.');
				const pair = await page.rect('.t-pair');
				const note = await page.rect('.t-pair + .t-help');
				expect(Math.round(note.top - pair.bottom)).toBe(8);
				const more = (n: number) => page.raw.locator(`.t-pair > .t-field:nth-child(${n}) button[aria-label="Más"]`);
				const less = (n: number) => page.raw.locator(`.t-pair > .t-field:nth-child(${n}) button[aria-label="Menos"]`);
				expect(await more(2).isDisabled()).toBe(true);
				await more(1).click();
				expect(await more(2).isDisabled()).toBe(false);
				await more(2).click();
				expect(await help()).toBe('Paga 3 de cada 4.');
				expect(await more(2).isDisabled()).toBe(true);
				await less(1).click();
				expect(await help()).toBe('Paga 2 de cada 3.');
			} finally {
				await page.close();
			}
		});
	}
});

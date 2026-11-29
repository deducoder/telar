import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('TimeLeft on a card', () => {
	for (const theme of behaviorThemes) {
		it(`sits at the right of the card head and the three states look different (${theme})`, async () => {
			const page = await openFixture('TimeLeftFixture', { theme });
			try {
				const card = await page.rect('#run');
				const badge = await page.rect('#run .t-badge');
				expect(Math.abs(card.right - 20 - badge.right)).toBeLessThan(1);
				const look = async (id: string) => page.style(`#${id} .t-badge`, ['backgroundColor', 'color']);
				const [run, warn, gone] = [await look('run'), await look('warn'), await look('gone')];
				expect(warn.backgroundColor).not.toBe(run.backgroundColor);
				expect(gone.color).not.toBe(run.color);
				expect(await page.evaluate<number>(`document.querySelectorAll('#gone svg').length`)).toBe(0);
				expect(await page.evaluate<number>(`document.querySelectorAll('#warn .t-badge svg').length`)).toBe(1);
			} finally {
				await page.close();
			}
		});
	}
});

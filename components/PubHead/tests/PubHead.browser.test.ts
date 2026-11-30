import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`PubHead (${theme})`, () => {
		it('puts the language at the left and the history at the right with drawn icons', async () => {
			const page = await openFixture('PubHeadComponentFixture', { theme, width: 360, height: 300 });
			try {
				const body = await page.rect('#body');
				const lang = await page.rect('.t-pubhead > :first-child');
				const history = await page.rect('.t-pubhead > :last-child');
				expect(Math.round(lang.left)).toBe(Math.round(body.left - 8));
				expect(Math.round(history.right)).toBe(Math.round(body.right + 8));
				const boxes = await page.evaluate(() =>
					Array.from(document.querySelectorAll<SVGPathElement>('.t-pubhead path')).map((p) => p.getBBox().width)
				);
				expect(boxes).toHaveLength(2);
				for (const width of boxes) expect(width).toBeGreaterThan(400);
			} finally {
				await page.close();
			}
		});

		it('reserves nothing at the right without history', async () => {
			const page = await openFixture('PubHeadComponentFixture', { theme, props: { history: '' }, width: 360, height: 300 });
			try {
				expect(await page.evaluate(() => document.querySelectorAll('.t-pubhead > *').length)).toBe(1);
			} finally {
				await page.close();
			}
		});
	});
}

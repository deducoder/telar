import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`feature photo card (${theme})`, () => {
		it('is one and a half grid cards wide with a square photo, a name up to two lines and a description in one', async () => {
			const page = await openFixture('FeatureFixture', { theme, width: 390 });
			try {
				const screen = await page.rect('#screen');
				const card = await page.rect('#f');
				expect(Math.round(card.width)).toBe(Math.round(((screen.width - 16) / 2) * 1.5));
				const photo = await page.rect('#f .ph');
				expect(Math.abs(photo.width / photo.height - 1)).toBeLessThan(0.01);
				expect(Math.round((await page.rect('#fn')).height)).toBe(48);
				expect(Math.round((await page.rect('#fd')).height)).toBe(20);
				expect(await page.evaluate<boolean>(`['#fn', '#fd'].every((s) => { const e = document.querySelector(s); return e.scrollHeight > e.clientHeight; })`)).toBe(true);
				expect((await page.style('#f', ['flexShrink'])).flexShrink).toBe('0');
			} finally {
				await page.close();
			}
		});

		it('has the foot of the grid: its data and the icon button of 44 of its action', async () => {
			const page = await openFixture('FeatureFixture', { theme, width: 390 });
			try {
				const foot = await page.rect('#ff');
				const grid = await page.rect('#gf');
				expect(Math.round(foot.height)).toBe(Math.round(grid.height));
				const btn = await page.rect('#fb');
				expect([Math.round(btn.width), Math.round(btn.height)]).toEqual([44, 44]);
				const price = await page.rect('#fp');
				expect(price.right).toBeLessThanOrEqual(btn.left);
				expect(btn.right).toBeLessThanOrEqual(foot.right + 0.5);
				const a = await page.style('#ff', ['marginLeft', 'marginTop', 'minHeight']);
				const b = await page.style('#gf', ['marginLeft', 'marginTop', 'minHeight']);
				expect(a).toEqual(b);
			} finally {
				await page.close();
			}
		});
	});
}

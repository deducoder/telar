import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the public page header (${theme})`, () => {
		it('puts the language at the left and the history at the right, loose icon buttons, with no bar and no background', async () => {
			const page = await openFixture('PubheadFixture', { theme, width: 360, height: 400 });
			try {
				const body = await page.rect('#body');
				const lang = await page.rect('#lang');
				const history = await page.rect('#history');
				// margin-inline:-8px lets the 44 px targets sit 8 px outside the content column, so their icons line up with it.
				expect(Math.round(lang.left)).toBe(Math.round(body.left - 8));
				expect(Math.round(history.right)).toBe(Math.round(body.right + 8));
				expect(Math.round(lang.top)).toBe(Math.round(history.top));
				const head = await page.style('#head', ['display', 'justifyContent', 'alignItems', 'backgroundColor', 'boxShadow', 'borderTopWidth']);
				expect(head).toMatchObject({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0)', boxShadow: 'none', borderTopWidth: '0px' });
			} finally {
				await page.close();
			}
		});

		it('reserves nothing at the right when there is only the language', async () => {
			const page = await openFixture('PubheadFixture', { theme, props: { history: 'false' }, width: 360, height: 400 });
			try {
				const body = await page.rect('#body');
				expect(await page.evaluate(() => document.querySelectorAll('#head > *').length)).toBe(1);
				const lang = await page.rect('#lang');
				expect(Math.round(lang.left)).toBe(Math.round(body.left - 8));
				const head = await page.rect('#head');
				expect(Math.round(head.right - lang.right)).toBe(Math.round(body.right + 8 - lang.right));
			} finally {
				await page.close();
			}
		});
	});
}

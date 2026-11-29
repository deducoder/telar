import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`Card fixed (${theme})`, () => {
		for (const width of [360, 820, 1440]) {
			it(`measures 252 in all of its variants at ${width}`, async () => {
				const page = await openFixture('CardFixedFixture', { theme, width, height: 1000, props: { width: String(Math.min(width, 400)) } });
				try {
					const heights = await page.evaluate(() => Array.from(document.querySelectorAll('article')).map((a) => Math.round(a.getBoundingClientRect().height)));
					expect(heights).toEqual([252, 252, 252]);
				} finally {
					await page.close();
				}
			});
		}

		it('cuts the summary to one line with an ellipsis and keeps the total inside', async () => {
			const page = await openFixture('CardFixedFixture', { theme, width: 360, height: 1000 });
			try {
				const summary = await page.evaluate(() => {
					const el = document.querySelectorAll<HTMLElement>('.t-card-sum')[1];
					const cs = getComputedStyle(el);
					return { height: Math.round(el.getBoundingClientRect().height), overflow: cs.textOverflow, wrap: cs.whiteSpace, cut: el.scrollWidth > el.clientWidth };
				});
				expect(summary).toEqual({ height: 22, overflow: 'ellipsis', wrap: 'nowrap', cut: true });
			} finally {
				await page.close();
			}
		});

		it('puts the actions or the help at the bottom of the card, on the same line in every variant', async () => {
			const page = await openFixture('CardFixedFixture', { theme, width: 360, height: 1000 });
			try {
				const gaps = await page.evaluate(() =>
					Array.from(document.querySelectorAll('article')).map((a) => {
						const foot = a.querySelector('.t-card-foot')!.getBoundingClientRect();
						return Math.round(a.getBoundingClientRect().bottom - foot.bottom);
					})
				);
				expect(new Set(gaps).size).toBe(1);
			} finally {
				await page.close();
			}
		});

		it('outlines only the card whose detail is open, with the accent', async () => {
			const page = await openFixture('CardFixedFixture', { theme, width: 360, height: 1000 });
			try {
				const shadows = await page.evaluate(() => Array.from(document.querySelectorAll('article')).map((a) => getComputedStyle(a).boxShadow));
				expect(shadows[0]).toBe('none');
				expect(shadows[1]).not.toBe('none');
				expect(shadows[1]).toContain('inset');
				expect(shadows[2]).toBe('none');
			} finally {
				await page.close();
			}
		});
	});
}

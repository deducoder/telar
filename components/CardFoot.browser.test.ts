import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of ['light', 'dark']) {
	describe(`Card foot with two decisions (${theme})`, () => {
		const measure = async (card: number) => {
			const page = await openFixture('CardFootFixture', { theme, width: card + 40, height: 600, props: { card: String(card) } });
			try {
				return await page.evaluate(() => {
					const art = document.querySelector('article')!.getBoundingClientRect();
					const pad = parseFloat(getComputedStyle(document.querySelector('article')!).paddingRight);
					const [a, b] = Array.from(document.querySelectorAll('.t-card-foot>.t-btn')).map((el) => el.getBoundingClientRect());
					return { right: art.right - pad, aLeft: a.left - art.left - pad, bRight: b.right, gap: b.left - a.right, width: [a.width, b.width], overflows: Array.from(document.querySelectorAll('.t-card-foot>.t-btn')).map((el) => el.scrollWidth > el.clientWidth) };
				});
			} finally {
				await page.close();
			}
		};

		it('keeps both buttons inside the card and its padding in a column of 280', async () => {
			const m = await measure(280);
			expect(m.bRight).toBeLessThanOrEqual(m.right + 0.5);
			expect(m.aLeft).toBeGreaterThanOrEqual(-0.5);
			expect(m.overflows).toEqual([false, false]);
		});

		it('keeps the foot as it is in wider cards', async () => {
			// 326 is a phone and 288+ a desktop column: two equal columns of 8 between them with the buttons at 32 of padding.
			for (const card of [326, 360, 432]) {
				const m = await measure(card);
				const inner = card - 40;
				expect(m.gap).toBeCloseTo(8, 0);
				expect(m.width[0] + m.width[1] + 8).toBeCloseTo(inner, 0);
				expect(m.bRight).toBeLessThanOrEqual(m.right + 0.5);
			}
		});
	});
}

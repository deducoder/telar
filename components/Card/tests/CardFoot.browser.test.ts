import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`Card foot with two decisions (${theme})`, () => {
		const measure = async (card: number, labels: { no?: string; yes?: string } = {}) => {
			const page = await openFixture('CardFootFixture', { theme, width: card + 40, height: 600, props: { card: String(card), ...labels } });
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

		it('keeps longer verbs inside the card in a column a little wider than 280', async () => {
			for (const card of [330, 340]) {
				const m = await measure(card, { no: 'Posponer', yes: 'Confirmar pedido' });
				expect(m.bRight).toBeLessThanOrEqual(m.right + 0.5);
				expect(m.aLeft).toBeGreaterThanOrEqual(-0.5);
			}
		});

		it('does not paint a label longer than its button outside of it', async () => {
			const page = await openFixture('CardFootFixture', { theme, width: 320, height: 600, props: { card: '280', no: 'Posponer entrega', yes: 'Confirmar pedido' } });
			try {
				const r = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('.t-card-foot>.t-btn')).map((el) => getComputedStyle(el).overflow));
				expect(r).toEqual(['hidden', 'hidden']);
			} finally {
				await page.close();
			}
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

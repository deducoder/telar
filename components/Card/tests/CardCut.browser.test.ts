import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`Card of a fixed height (${theme})`, () => {
		const open = (props: Record<string, string> = {}) => openFixture('CardCutFixture', { theme, width: 390, height: 900, props });
		/** Whether the block that does not fit is what a touch finds at a point of the card, from its left and from its bottom edge. */
		const block = (page: FixturePage, x: number, y: number) =>
			page.raw.evaluate(({ x, y }) => {
				const card = document.querySelector('#full article')!.getBoundingClientRect();
				return document.elementFromPoint(card.left + x, card.bottom + y)?.id === 'bleed';
			}, { x, y });
		/** The color drawn at a point of the card, from its left and from its bottom edge. A round corner is read from what is drawn: WebKit finds under a touch what a round corner cuts. */
		const drawn = async (page: FixturePage, x: number, y: number) => {
			const card = await page.rect('#full article');
			return (await page.raw.screenshot({ clip: { x: card.left + x, y: card.bottom + y, width: 1, height: 1 } })).toString('base64');
		};

		it('cuts what does not fit at its edge, with round corners, with its menu closed and open', async () => {
			const page = await open();
			try {
				const card = await page.rect('#full article');
				expect(card.height).toBe(252);
				for (const state of ['closed', 'open']) {
					if (state === 'open') {
						await page.raw.locator('#full').getByRole('button', { name: 'Opciones' }).click();
						await page.settled();
					}
					expect(await block(page, 40, -2), `${state}: reaches the edge`).toBe(true);
					expect(await block(page, 40, 2), `${state}: ends at the edge`).toBe(false);
					const [outside, corner, inside] = [await drawn(page, -3, -3), await drawn(page, 3, -3), await drawn(page, 40, -3)];
					expect(inside, `${state}: the block is drawn at the bottom`).not.toBe(outside);
					expect(corner, `${state}: the corner stays round`).toBe(outside);
					// Closed only: the shadow of the open menu falls on the right corner
					if (state === 'closed') expect(await drawn(page, card.width - 3, -3), 'the other corner too').toBe(await drawn(page, card.width + 3, -3));
				}
			} finally {
				await page.close();
			}
		});
	});
}

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`long words in a two-line row and the footer (${theme})`, () => {
		it('wraps them anywhere, so the screen does not widen', async () => {
			const page = await openFixture('WrapFixture', { theme, width: 360, height: 760 });
			try {
				for (const selector of ['#small', '#brand', '#about', '#rights']) {
					expect((await page.style(selector, ['overflowWrap'])).overflowWrap, selector).toBe('anywhere');
				}
				const widest = await page.evaluate(() => document.documentElement.scrollWidth);
				expect(widest).toBeLessThanOrEqual(360);
				for (const selector of ['#row', '#foot', '#rights']) {
					const box = await page.rect(selector);
					expect(box.right, selector).toBeLessThanOrEqual(360);
				}
			} finally {
				await page.close();
			}
		});
	});
}

/** The height of a card and the width and height of each of its parts. */
const boxes = (ids: string[]) =>
	Object.fromEntries(
		ids.map((id) => {
			const card = document.querySelector(`#${id} .t-card`)!;
			const parts = card.querySelectorAll('h4, p, .t-card-head > div > span, .t-help, .t-total > div');
			// The label of a total is as wide as its text, so only its height is a measure of the card
			const size = (one: Element) => (one.matches('.t-total > div') ? [one.getBoundingClientRect().height] : [one.getBoundingClientRect().width, one.getBoundingClientRect().height]).map(Math.round);
			return [id, [size(card), ...[...parts].map(size)]];
		})
	);

for (const theme of behaviorThemes) {
	describe(`a card whose text fits (${theme})`, () => {
		it.each([390, 320])('keeps its boxes at %i', async (width) => {
			const page = await openFixture('CardWrapFixture', { theme, width, height: 760 });
			try {
				const found = await page.raw.evaluate(boxes, ['comp', 'hand', 'help', 'total']);
				// The card is as wide as the screen less its 16 at each side, and what it holds less its 20; the options take 52 of the head
				const card = width - 32;
				const inner = card - 40;
				const head = inner - 52;
				expect(found).toEqual({
					comp: [[card, 122], [head, 24], [head, 18], [inner, 24]],
					hand: [[card, 104], [inner, 24], [inner, 24]],
					help: [[card, 102], [inner, 24], [inner, 18]],
					total: [[card, 252], [inner, 24], [inner, 22], [22]]
				});
			} finally {
				await page.close();
			}
		});
	});
}

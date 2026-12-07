import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The boxes of the cards of a place of the fixture, with the lines their name and description take. */
const cards = (id: string) => {
	const lines = (el: Element | null) => (el ? Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)) : 0);
	return [...document.getElementById(id)!.querySelectorAll<HTMLElement>('.t-card')].map((card) => {
		const box = card.getBoundingClientRect();
		const name = card.querySelector('h4')!;
		return {
			left: box.left,
			top: box.top,
			width: box.width,
			height: box.height,
			name: { lines: lines(name), font: getComputedStyle(name).font, clipped: name.scrollHeight > name.clientHeight + 1 },
			desc: lines(card.querySelector('.t-card-desc'))
		};
	});
};

for (const theme of behaviorThemes) {
	describe(`the grid of selling cards (${theme})`, () => {
		for (const width of [390, 320]) {
			it(`lays the cards in two equal columns 16 apart at ${width}, the last of an odd number alone in its column`, async () => {
				const page = await openFixture('CardGridFixture', { width, height: 2400, theme });
				try {
					const [a, b, c] = await page.raw.evaluate(cards, 'grid');
					const column = (width - 32 - 16) / 2;
					expect(Math.round(a.width)).toBe(Math.round(column));
					expect(Math.round(b.width)).toBe(Math.round(column));
					expect(Math.round(b.left - (a.left + a.width))).toBe(16);
					// The third starts the second row, 16 under the first, as wide as one column
					expect(Math.round(c.left)).toBe(Math.round(a.left));
					expect(Math.round(c.top - (a.top + a.height))).toBe(16);
					expect(Math.round(c.width)).toBe(Math.round(column));
				} finally {
					await page.close();
				}
			});

			it(`keeps the cards of a row as tall as each other at ${width}: a long name wraps to its second line and is cut there`, async () => {
				const page = await openFixture('CardGridFixture', { width, height: 2400, theme });
				try {
					const [a, b] = await page.raw.evaluate(cards, 'grid');
					expect(a.height).toBe(b.height);
					expect(a.name.lines).toBe(1);
					expect(b.name.lines).toBe(2);
					expect(b.name.clipped).toBe(true);
					expect(a.name.font).toMatch(/^500 16px \/ 24px /);
				} finally {
					await page.close();
				}
			});
		}
	});
}

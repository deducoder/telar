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

for (const theme of behaviorThemes) {
	describe(`the featured selling cards (${theme})`, () => {
		it('measure one and a half grid cards, with a square photo, in a row where the next one peeks in', async () => {
			const page = await openFixture('CardGridFixture', { width: 390, height: 2400, theme });
			try {
				const [grid] = await page.raw.evaluate(cards, 'grid');
				const [first, second] = await page.raw.evaluate(cards, 'featured');
				expect(Math.round(first.width)).toBe(Math.round(grid.width * 1.5));
				const photo = await page.raw.evaluate(() => document.querySelector('#featured .t-card-ph > .ph')!.getBoundingClientRect());
				expect(Math.round(photo.width)).toBe(Math.round(photo.height));
				// The next card starts inside the screen
				expect(second.left).toBeLessThan(390);
				expect(second.left + second.width).toBeGreaterThan(390);
			} finally {
				await page.close();
			}
		});
	});
}

/** The boxes of the large card, its photo, its plate, its description and its button. */
const large = () => {
	const card = document.querySelector('#wide .t-card')!;
	const box = (el: Element) => {
		const { left, top, right, bottom, width, height } = el.getBoundingClientRect();
		return { left, top, right, bottom, width, height };
	};
	const desc = card.querySelector('.t-card-plate > .t-card-desc')!;
	return {
		card: box(card),
		photo: box(card.querySelector('.t-card-ph > .ph')!),
		plate: box(card.querySelector('.t-card-plate')!),
		plateColor: getComputedStyle(card.querySelector('.t-card-plate')!).backgroundColor,
		cardColor: getComputedStyle(card).backgroundColor,
		desc: { ...box(desc), lines: Math.round(desc.getBoundingClientRect().height / parseFloat(getComputedStyle(desc).lineHeight)), clipped: desc.scrollHeight > desc.clientHeight + 1 },
		button: box(card.querySelector('.t-card-plate .t-iconbtn')!)
	};
};

for (const theme of behaviorThemes) {
	describe(`the large selling card (${theme})`, () => {
		it('takes the whole column with a square photo and puts its text on a plate of the surface inside the photo, 16 from its edges', async () => {
			const page = await openFixture('CardGridFixture', { width: 390, height: 2400, theme });
			try {
				const { card, photo, plate, plateColor, cardColor } = await page.raw.evaluate(large);
				expect(Math.round(card.width)).toBe(390 - 32);
				expect(Math.round(photo.width)).toBe(Math.round(photo.height));
				expect(Math.round(plate.left - card.left)).toBe(16);
				expect(Math.round(card.right - plate.right)).toBe(16);
				expect(Math.round(card.bottom - plate.bottom)).toBe(16);
				expect(plate.top).toBeGreaterThan(photo.top);
				expect(plateColor).toBe(cardColor);
			} finally {
				await page.close();
			}
		});

		it('cuts its description at the second line, before the column of its button', async () => {
			const page = await openFixture('CardGridFixture', { width: 390, height: 2400, theme });
			try {
				const { desc, button } = await page.raw.evaluate(large);
				expect(desc.lines).toBe(2);
				expect(desc.clipped).toBe(true);
				expect(desc.right).toBeLessThanOrEqual(button.left);
			} finally {
				await page.close();
			}
		});
	});
}

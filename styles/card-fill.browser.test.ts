import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** A status with fill at the end of a head, and the room of the title beside it. */
const filled = (id: string) => {
	const card = document.querySelector(`#${id} .t-card`)!;
	const inner = card.getBoundingClientRect().right - 20;
	const head = card.querySelector('.t-card-head')!;
	const title = head.firstElementChild!.getBoundingClientRect();
	const badge = head.querySelector(':scope > .t-badge')!;
	const box = badge.getBoundingClientRect();
	return {
		height: box.height,
		width: box.width,
		end: inner - box.right,
		apart: box.left - title.right,
		title: title.width,
		cut: badge.scrollWidth > badge.clientWidth,
		/** What of the title passes the edge of its card. */
		out: Math.max(0, head.querySelector('h4')!.getBoundingClientRect().right - inner)
	};
};

for (const theme of behaviorThemes) {
	describe(`a status with fill in other cards (${theme})`, () => {
		it.each([390, 320])('is cut inside a card at %i when Card gets it at its end, with content too', async (width) => {
			const page = await openFixture('CardFillFixture', { theme, width, height: 900 });
			try {
				// The title keeps its longest word
				for (const [id, title] of [['end', 64], ['content', 64]] as const) {
					const { width: _, title: measured, ...found } = await page.raw.evaluate(filled, id);
					expect(found, id).toEqual({ height: 24, end: 0, apart: 12, cut: true, out: 0 });
					// The width of a word, which each engine measures its own way
					expect(Math.abs(measured - title), `${id} title ${measured}`).toBeLessThanOrEqual(2);
				}
			} finally {
				await page.close();
			}
		});

		it('keeps title and status inside a card too narrow for the longest word of its title: the status is cut at 44', async () => {
			const page = await openFixture('CardFillFixture', { theme, width: 390, height: 900 });
			try {
				for (const [id, title] of [['narrow', 64], ['narrower', 40]] as const) {
					expect(await page.raw.evaluate(filled, id), id).toEqual({ height: 24, width: 44, end: 0, apart: 12, title, cut: true, out: 0 });
				}
			} finally {
				await page.close();
			}
		});
	});
}

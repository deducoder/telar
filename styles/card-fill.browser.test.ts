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

/** What an overview card draws of a long title, a long status and a status with fill. */
const overview = (id: string) => {
	const card = document.querySelector(`#${id} .t-card`)!;
	const title = card.querySelector('h4')!;
	const badge = card.querySelector('.t-badge')!.getBoundingClientRect();
	const icon = card.querySelector('.t-badge > .t-ico')?.getBoundingClientRect();
	return {
		card: card.getBoundingClientRect().height,
		title: [title.clientWidth, title.clientHeight],
		badge: badge.height,
		icon: icon ? [icon.left - badge.left, icon.top - badge.top, icon.width] : null,
		wider: badge.width > card.getBoundingClientRect().width - 40
	};
};

for (const theme of behaviorThemes) {
	describe(`a status with fill in other cards (${theme})`, () => {
		it.each([390, 320])('is cut inside a card at %i when Card gets it at its end, at a fixed height too', async (width) => {
			const page = await openFixture('CardFillFixture', { theme, width, height: 900 });
			try {
				// The title keeps its longest word; in a card of a fixed height it keeps one line, so there that is the whole of it
				for (const [id, title] of [['end', 64], ['fixed', 108]] as const) {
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

		// The numbers are those of the stylesheet before this: the overview card leaves Telar in v0.16.0 and keeps how it was
		it.each([
			{ width: 390, inner: 318 },
			{ width: 320, inner: 248 }
		])('leaves an overview card written by hand as it was at $width', async ({ width, inner }) => {
			const page = await openFixture('CardFillFixture', { theme, width, height: 900 });
			try {
				expect(await page.raw.evaluate(overview, 'overview')).toEqual({ card: 104, title: [inner, 22], badge: 18, icon: [0, 1, 16], wider: true });
				expect(await page.raw.evaluate(overview, 'overview-fill')).toEqual({ card: 120, title: [0, 44], badge: 24, icon: [7, 4, 16], wider: true });
			} finally {
				await page.close();
			}
		});
	});
}

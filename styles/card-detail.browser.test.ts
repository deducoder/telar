import { PNG } from 'pngjs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** How what follows the status sits in a card written with the dot in its text. */
const beside = (id: string) => {
	const card = document.querySelector(`#${id} .t-card`)!;
	const line = card.querySelector('.t-card-head > div > span')!;
	const badge = line.firstElementChild!.getBoundingClientRect();
	const rest = line.querySelector(':scope > span:last-child')!.getBoundingClientRect();
	return {
		card: card.getBoundingClientRect().height,
		down: rest.top - badge.top,
		height: rest.height,
		gap: rest.left - badge.right,
		end: line.getBoundingClientRect().right - rest.right
	};
};

/** The room between the status and the first letter of what follows it. */
const between = (id: string) => {
	const line = document.querySelector(`#${id} .t-card-head > div > span`)!;
	const badge = line.firstElementChild!.getBoundingClientRect();
	const rest = line.querySelector(':scope > span:last-child')!;
	const walker = document.createTreeWalker(rest, NodeFilter.SHOW_TEXT);
	let text = walker.nextNode() as Text;
	while (!text.data.trim()) text = walker.nextNode() as Text;
	const range = document.createRange();
	range.setStart(text, text.data.search(/\S/));
	range.setEnd(text, text.data.search(/\S/) + 1);
	return { x: badge.right + 0.5, y: badge.top, width: range.getBoundingClientRect().left - badge.right - 1, height: badge.height };
};

/** How many pixels of a piece of the screen differ from its first one: what is drawn on the surface there. */
const drawn = async (page: Awaited<ReturnType<typeof openFixture>>, clip: { x: number; y: number; width: number; height: number }) => {
	const { data } = PNG.sync.read(await page.raw.screenshot({ clip, fullPage: true }));
	let count = 0;
	for (let at = 0; at < data.length; at += 4) if (Math.abs(data[at] - data[0]) + Math.abs(data[at + 1] - data[1]) + Math.abs(data[at + 2] - data[2]) > 24) count++;
	return count;
};

for (const theme of behaviorThemes) {
	describe(`what follows the status of a card (${theme})`, () => {
		// The numbers are those of the stylesheet before t-card-sub-sep, where these cards fit
		it.each([
			{ width: 390, id: 'attention', card: 82, height: 18 },
			{ width: 390, id: 'answer', card: 82, height: 18 },
			{ width: 390, id: 'words', card: 82, height: 18 },
			{ width: 320, id: 'attention', card: 82, height: 18 },
			{ width: 320, id: 'words', card: 100, height: 36 }
		])('stays beside it in a card with its dot in the text that fit: $id at $width', async ({ width, id, card, height }) => {
			const page = await openFixture('CardLegacyFixture', { theme, width, height: 760 });
			try {
				expect(await page.raw.evaluate(beside, id)).toEqual({ card, down: 0, height, gap: 6, end: 0 });
			} finally {
				await page.close();
			}
		});

		it('goes below whole when its longest word does not fit beside the status, instead of being split', async () => {
			const page = await openFixture('CardLegacyFixture', { theme, width: 320, height: 760 });
			try {
				const { card, down, height } = await page.raw.evaluate(beside, 'answer');
				expect({ card, down, height }).toEqual({ card: 106, down: 24, height: 18 });
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('breaks a word wider than the card inside it at %i', async (width) => {
			const page = await openFixture('CardLegacyFixture', { theme, width, height: 760 });
			try {
				const past = await page.raw.evaluate(() => {
					const rest = document.querySelector('#word .t-card-head > div > span > span:last-child')!;
					return { past: rest.getBoundingClientRect().right - rest.closest('.t-card-head > div')!.getBoundingClientRect().right, hidden: rest.scrollWidth - rest.clientWidth, page: document.documentElement.scrollWidth };
				});
				expect(past).toEqual({ past: 0, hidden: 0, page: width });
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('is after a dot that is drawn at %i when both share a line', async (width) => {
			const page = await openFixture('CardStatusFixture', { theme, width, height: 760 });
			try {
				for (const id of ['comp', 'hand']) expect(await drawn(page, await page.raw.evaluate(between, id)), id).toBeGreaterThan(0);
			} finally {
				await page.close();
			}
		});

		it('is read aloud apart from the status', async () => {
			const page = await openFixture('CardStatusFixture', { theme, width: 390, height: 760 });
			try {
				for (const id of ['comp', 'hand']) {
					const heard = await page.raw.locator(`#${id} .t-card-head > div > span`).ariaSnapshot();
					// Two words of the line, with no dot between them: the dot is only drawn
					expect(heard, id).toBe('- text: En curso Vence el 30');
					// The snapshot puts a space of its own around each box: the one a screen reader gets is the separator's
					expect(await page.raw.evaluate((id) => getComputedStyle(document.querySelector(`#${id} .t-card-sub-sep`)!, '::after').content, id), id).toBe('"\u200b "');
				}
			} finally {
				await page.close();
			}
		});
	});
}

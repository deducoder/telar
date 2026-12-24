import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** A line of detail of one row: its height, the card's, and what separates its status from the date after the dot, less the dot. */
const row = (id: string) => {
	const card = document.querySelector(`#${id} .t-card`)!;
	const line = card.querySelector('.t-card-head > div > span')!;
	const badge = line.firstElementChild!.getBoundingClientRect();
	const rest = line.querySelector(':scope > span:last-child')!;
	// The first letter after the dot, however the dot is written or drawn
	const walker = document.createTreeWalker(rest, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
		const at = node.data.search(/[^·\s]/);
		if (at < 0) continue;
		range.setStart(node, at);
		range.setEnd(node, at + 1);
		break;
	}
	const probe = document.createElement('span');
	probe.textContent = '· ';
	probe.style.cssText = 'position:absolute;white-space:pre';
	// In the line itself, so it is written in its type
	line.append(probe);
	const dot = probe.getBoundingClientRect().width;
	probe.remove();
	const letter = range.getBoundingClientRect();
	return {
		card: card.getBoundingClientRect().height,
		line: line.getBoundingClientRect().height,
		badge: [badge.left - card.getBoundingClientRect().left, badge.top - line.getBoundingClientRect().top, badge.height].map(Math.round),
		sameRow: Math.abs(letter.top + letter.height / 2 - (badge.top + badge.height / 2)) < 3,
		gap: letter.left - badge.right - dot
	};
};

for (const theme of behaviorThemes) {
	describe(`the line of detail of a card with its status (${theme})`, () => {
		it.each([390, 320])('keeps status, dot and date in a row at %i when they fit', async (width) => {
			const page = await openFixture('CardStatusFixture', { theme, width, height: 760 });
			try {
				for (const id of ['comp', 'legacy']) {
					const { gap, ...found } = await page.raw.evaluate(row, id);
					expect(found, id).toEqual({ card: 82, line: 18, badge: [20, 0, 18], sameRow: true });
					expect(Math.abs(gap - 6), id).toBeLessThanOrEqual(0.5);
				}
			} finally {
				await page.close();
			}
		});
	});
}

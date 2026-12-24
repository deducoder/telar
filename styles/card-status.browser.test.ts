import { PNG } from 'pngjs';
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
	probe.style.cssText = 'position:absolute;min-width:0;white-space:pre';
	// In the line itself, so it is written in its type, and without the least width of what follows a status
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

/** Where the status and the date of a line of detail sit, what each of its lines starts with and the room at the side of the status. */
const lines = (id: string) => {
	const card = document.querySelector(`#${id} .t-card`)!;
	const line = card.querySelector('.t-card-head > div > span')!;
	const box = line.getBoundingClientRect();
	const badge = line.firstElementChild!.getBoundingClientRect();
	const rest = line.querySelector(':scope > span:last-child')!.getBoundingClientRect();
	// The room of the line ends where the options or the padding of the card start
	const edge = card.querySelector('.t-iconbtn')?.getBoundingClientRect().left ?? card.getBoundingClientRect().right - 20;
	const starts: { row: number; char: string }[] = [];
	let right = 0;
	const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
		for (let at = 0; at < node.data.length; at++) {
			if (!node.data[at].trim()) continue;
			range.setStart(node, at);
			range.setEnd(node, at + 1);
			const letter = range.getBoundingClientRect();
			right = Math.max(right, letter.right);
			const row = Math.floor((letter.top + letter.height / 2 - box.top) / 18);
			if (!starts.some((one) => one.row === row)) starts.push({ row, char: node.data[at] });
		}
	}
	return {
		badge: { height: badge.height, past: Math.max(badge.right, right) - edge },
		rest: { below: rest.top - badge.bottom, indent: rest.left - box.left },
		height: box.height,
		starts: starts.map((one) => one.char),
		beside: { x: badge.right + 0.5, y: badge.top, width: box.right - badge.right - 0.5, height: 18 }
	};
};

/** How many pixels of a piece of the screen differ from its first one: what is drawn on the surface there. */
const drawn = async (page: Awaited<ReturnType<typeof openFixture>>, clip: { x: number; y: number; width: number; height: number }) => {
	const { data } = PNG.sync.read(await page.raw.screenshot({ clip, fullPage: true }));
	let count = 0;
	for (let at = 0; at < data.length; at += 4) if (Math.abs(data[at] - data[0]) + Math.abs(data[at + 1] - data[1]) + Math.abs(data[at + 2] - data[2]) > 24) count++;
	return count;
};

for (const theme of behaviorThemes) {
	describe(`the line of detail of a card with its status (${theme})`, () => {
		it.each([390, 320])('keeps status, dot and date in a row at %i when they fit', async (width) => {
			const page = await openFixture('CardStatusFixture', { theme, width, height: 760 });
			try {
				for (const id of ['comp', 'hand', 'legacy']) {
					const { gap, ...found } = await page.raw.evaluate(row, id);
					expect(found, id).toEqual({ card: 82, line: 18, badge: [20, 0, 18], sameRow: true });
					expect(Math.abs(gap - 6), id).toBeLessThanOrEqual(0.5);
				}
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('wraps a long status inside its card at %i, so the screen does not widen', async (width) => {
			const page = await openFixture('CardStatusFixture', { theme, width, height: 900, props: { long: '1' } });
			try {
				for (const id of ['comp', 'hand', 'legacy']) {
					const { badge } = await page.raw.evaluate(lines, id);
					expect(badge.past, id).toBeLessThanOrEqual(0);
					expect(badge.height, id).toBeGreaterThanOrEqual(36);
				}
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('puts the date below the status at %i, with no line that starts with a dot', async (width) => {
			const page = await openFixture('CardStatusFixture', { theme, width, height: 900, props: { long: '1' } });
			try {
				for (const id of ['comp', 'fits', 'dots', 'hand']) {
					const { rest, starts, beside } = await page.raw.evaluate(lines, id);
					expect(rest, id).toEqual({ below: 0, indent: 0 });
					expect(starts.length, id).toBeGreaterThan(1);
					expect(starts, id).not.toContain('·');
					// The dot is drawn, not written: nothing is painted at the side of the status
					if (beside.width >= 1) expect(await drawn(page, beside), id).toBe(0);
				}
			} finally {
				await page.close();
			}
		});
	});
}

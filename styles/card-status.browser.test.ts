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

/** A status with fill at the end of a head: its box, the room of its title and where its symbol and its text sit in it. */
const filled = (id: string) => {
	const card = document.querySelector(`#${id} .t-card`)!;
	const head = card.querySelector('.t-card-head')!;
	const title = head.firstElementChild!.getBoundingClientRect();
	const badge = head.querySelector(':scope > .t-badge')!;
	const box = badge.getBoundingClientRect();
	const text = [...badge.childNodes].filter((one): one is Text => one.nodeType === 3 && Boolean(one.textContent!.trim())).at(-1)!;
	const range = document.createRange();
	range.setStart(text, text.data.search(/\S/));
	range.setEnd(text, text.data.trimEnd().length);
	const words = range.getBoundingClientRect();
	const symbol = badge.querySelector('.t-ico')?.getBoundingClientRect();
	const style = getComputedStyle(badge);
	return {
		height: box.height,
		top: box.top - title.top,
		/** From the badge to the inner edge of the card. */
		end: card.getBoundingClientRect().right - 20 - box.right,
		/** From the title to the badge. */
		apart: box.left - title.right,
		title: title.width,
		symbol: symbol && [symbol.left - box.left, symbol.top - box.top],
		before: words.left - (symbol ? symbol.right : box.left),
		after: box.right - words.right,
		cut: style.textOverflow === 'ellipsis' && badge.scrollWidth > badge.clientWidth
	};
};

for (const theme of behaviorThemes) {
	describe(`the status with fill of a card (${theme})`, () => {
		it.each([390, 320])('is cut with an ellipsis in one line at %i when it does not fit, and leaves its title its room', async (width) => {
			const page = await openFixture('CardStatusFixture', { theme, width, height: 900, props: { long: '1' } });
			try {
				// The title keeps its longest word, so a short one takes two lines beside a long status
				for (const [id, title] of [['right', 64], ['righticon', 64], ['righttitle', 93]] as const) {
					const found = await page.raw.evaluate(filled, id);
					expect([found.height, found.end, found.apart, found.cut], id).toEqual([24, 0, 12, true]);
					// The width of a word, which each engine measures its own way
					expect(Math.abs(found.title - title), `${id} title ${found.title}`).toBeLessThanOrEqual(2);
					if (id === 'righticon') expect(found.symbol, id).toEqual([7, 4]);
				}
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('is drawn as before at %i when its text is short', async (width) => {
			const page = await openFixture('CardStatusFixture', { theme, width, height: 900 });
			try {
				for (const id of ['short', 'icon']) {
					const found = await page.raw.evaluate(filled, id);
					expect([found.height, found.top, found.end, found.apart, found.cut], id).toEqual([24, 2, 0, 12, false]);
					expect(found.symbol, id).toEqual(id === 'icon' ? [7, 4] : undefined);
					expect(Math.abs(found.before - (id === 'icon' ? 4 : 10)), id).toBeLessThanOrEqual(0.5);
					expect(Math.abs(found.after - 10), id).toBeLessThanOrEqual(0.5);
				}
			} finally {
				await page.close();
			}
		});
	});
}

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

		it.each([390, 320])('breaks a word wider than the card inside it at %i when a dot follows it', async (width) => {
			const page = await openFixture('CardStatusFixture', { theme, width, height: 900, props: { long: '1' } });
			try {
				const found = await page.raw.evaluate(() => {
					const rest = document.querySelector('#word .t-card-head > div > span > span:last-child')!;
					const range = document.createRange();
					range.selectNodeContents(rest);
					const column = rest.closest('.t-card-head > div')!.getBoundingClientRect();
					// How far what is read passes its column
					return { past: Math.max(0, Math.round(Math.max(...[...range.getClientRects()].map((one) => one.right)) - column.right)), read: rest.textContent };
				});
				expect(found).toEqual({ past: 0, read: 'Supercalifragilisticoespialidosoextraordinariamentelargo · 10:41' });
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

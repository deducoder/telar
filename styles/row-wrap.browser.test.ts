import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';
import FITS from './row-wrap.boxes.json';

afterAll(closeHarness);

/** The height of each case and the left, top, width and height of each of its parts, its symbols among them. */
const boxes = () =>
	Object.fromEntries(
		[...document.querySelectorAll('.telar > div')].map((host) => {
			const at = host.getBoundingClientRect();
			const parts = [...host.querySelectorAll('span, small, b, label, button, legend, p, input, svg')].map((part) => {
				const box = part.getBoundingClientRect();
				let width = box.width;
				// WebKit gives the box of a legend the whole width, so it is its text that is measured
				if (part.tagName === 'LEGEND') {
					const text = document.createRange();
					text.selectNodeContents(part);
					width = text.getBoundingClientRect().width;
				}
				return [box.left - at.left, box.top - at.top, width, box.height].map(Math.round);
			});
			return [host.id, [[Math.round(at.height)], ...parts]];
		})
	);

/** The statuses that are cut, by the id of their case. */
const cut = () =>
	[...document.querySelectorAll('.telar > div')].filter((host) => [...host.querySelectorAll('.t-badge')].some((badge) => getComputedStyle(badge).textOverflow === 'ellipsis' && badge.scrollWidth > badge.clientWidth)).map((host) => host.id);

for (const theme of behaviorThemes) {
	describe(`a row or a field whose text fits (${theme})`, () => {
		it.each([390, 320] as const)('keeps its boxes at %i, and no status of it is cut', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000 });
			try {
				await page.raw.evaluate(() => document.fonts.ready);
				const found: Record<string, number[][]> = await page.raw.evaluate(boxes);
				expect(Object.keys(found)).toEqual(Object.keys(FITS[width]));
				// WebKit draws a text a pixel wider or narrower than Chromium
				const moved = Object.entries(FITS[width] as Record<string, number[][]>).flatMap(([id, parts]) =>
					parts.length === found[id].length && parts.every((part, at) => part.every((one, side) => Math.abs(one - found[id][at][side]) <= 1)) ? [] : [{ id, was: parts, is: found[id] }]
				);
				expect(moved).toEqual([]);
				expect(await page.raw.evaluate(cut)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	});
}

/**
 * What of each case passes its row or its field, or goes under what is beside it, and how wide the page is with only these cases on it.
 * A case is named by the id of its host. A text ends where it paints, or at the box that cuts it.
 */
const out = (ids: string[]) => {
	for (const one of document.querySelectorAll<HTMLElement>('.telar > div')) one.hidden = !ids.includes(one.id);
	const past = ids.flatMap((id) => {
		const host = document.querySelector(`#${id}`)!.firstElementChild!;
		const edge = host.getBoundingClientRect().right;
		const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
		const range = document.createRange();
		const found: string[] = [];
		for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
			range.selectNodeContents(node);
			let cut = Infinity;
			for (let at = node.parentElement!; at !== host.parentElement; at = at.parentElement!) {
				if (getComputedStyle(at).overflowX !== 'visible') cut = Math.min(cut, at.getBoundingClientRect().right);
			}
			// The text of a row ends before what follows it at its side
			const column = node.parentElement!.closest('.t-row > span, .t-dl-row > span, .t-line > span, .t-row-open, .t-label');
			const limit = column ? column.getBoundingClientRect().right : edge;
			for (const line of range.getClientRects()) if (Math.min(line.right, cut) > limit + 0.5) found.push(`${id} ${node.data.slice(0, 16)} +${Math.round(line.right - limit)}`);
		}
		for (const part of host.querySelectorAll('span, button, input, .t-ico')) if (part.getBoundingClientRect().right > edge + 0.5) found.push(`${id} ${part.tagName}`);
		return found;
	});
	return { past, page: document.documentElement.scrollWidth };
};

const long = async (width: number, theme: string, ids: string[]) => {
	const page = await openFixture('RowWrapFixture', { theme, width, height: 3000, props: { long: '1' } });
	try {
		return await page.raw.evaluate(out, ids);
	} finally {
		await page.close();
	}
};

for (const theme of behaviorThemes) {
	describe(`a word wider than what holds it (${theme})`, () => {
		it.each([390, 320])('breaks inside its row or its data row at %i, in the name and in the second line', async (width) => {
			expect(await long(width, theme, ['one', 'two', 'text', 'photo', 'open', 'dl', 'dl-two'])).toEqual({ past: [], page: width });
		});

		it.each([390, 320])('breaks inside its field at %i, in the name, the help and the error', async (width) => {
			expect(await long(width, theme, ['label', 'label-row', 'count', 'error', 'center', 'legend', 'rep'])).toEqual({ past: [], page: width });
		});

		it.each([390, 320])('keeps the button beside a name and the count beside a help at %i, and the text gives way', async (width) => {
			const found = [];
			for (const props of [{}, { long: '1' }] as Record<string, string>[]) {
				const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props });
				try {
					found.push(
						await page.raw.evaluate(() =>
							[
								['#label-row .t-label', '#label-row button'],
								['#count [role=status] > .t-help', '#count .t-field-foot > .t-help']
							].map(([text, control]) => {
								const field = document.querySelector(control)!.closest('.t-field')!.getBoundingClientRect();
								const box = document.querySelector(control)!.getBoundingClientRect();
								const beside = document.querySelector(text)!.getBoundingClientRect();
								return { width: Math.round(box.width), past: Math.max(0, Math.round(box.right - field.right)), over: Math.max(0, Math.round(beside.right - box.left)) };
							})
						)
					);
				} finally {
					await page.close();
				}
			}
			const [short, long] = found;
			expect(long).toEqual(short.map((one) => ({ width: one.width, past: 0, over: 0 })));
		});
	});
}

/** A status at the side of a name: its box, what parts them, whether the name keeps its words whole and whether the status is cut. */
const status = (id: string) => {
	const host = document.querySelector(`#${id} :is(.t-row, .t-dl-row, .t-line)`)!;
	const name = host.querySelector<HTMLElement>(':scope > span:not([class]), :scope > .t-row-open')!;
	const badge = host.querySelector<HTMLElement>(':scope > .t-badge')!;
	// Every word of the name is painted in one line
	const walker = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	let parted = 0;
	for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
		for (const word of node.data.matchAll(/\S+/g)) {
			range.setStart(node, word.index);
			range.setEnd(node, word.index + word[0].length);
			if (range.getClientRects().length > 1) parted++;
		}
	}
	const symbol = badge.querySelector('.t-ico')!.getBoundingClientRect();
	const box = badge.getBoundingClientRect();
	return {
		height: box.height,
		apart: Math.round(box.left - name.getBoundingClientRect().right),
		parted,
		cut: getComputedStyle(badge).textOverflow === 'ellipsis' && badge.scrollWidth > badge.clientWidth,
		symbol: [Math.round(symbol.left - box.left), Math.round(symbol.top - box.top)]
	};
};

for (const theme of behaviorThemes) {
	describe(`a status with fill too long for its row (${theme})`, () => {
		it.each([390, 320])('is cut with an ellipsis at %i, keeps its shape and leaves the name its words', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 3000, props: { long: '1' } });
			try {
				// A row parts its name and its status by 12, a data row and a line by 16
				for (const [id, apart] of [['fill', 12], ['fill-link', 12], ['dl-fill', 16], ['line', 16]] as const) {
					expect(await page.raw.evaluate(status, id), id).toEqual({ height: 24, apart, parted: 0, cut: true, symbol: [7, 4] });
				}
				expect(await page.raw.evaluate(out, ['fill', 'fill-link', 'dl-fill', 'line', 'small-fill'])).toEqual({ past: [], page: width });
				const second = await page.raw.locator('#small-fill .t-badge').evaluate((el) => ({ height: el.getBoundingClientRect().height, cut: getComputedStyle(el).textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth }));
				expect(second).toEqual({ height: 24, cut: true });
				// What is cut is still read whole
				await page.raw.locator('.telar > div').evaluateAll((all) => all.forEach((one) => ((one as HTMLElement).hidden = false)));
				expect(await page.raw.locator('#fill-link a').ariaSnapshot()).toContain('Esperando la confirmación del restaurante y del pago');
			} finally {
				await page.close();
			}
		});
	});
}

/** The status of a second line and what follows it, and what each painted line of that second line starts with. */
const second = (id: string) => {
	const line = document.querySelector(`#${id} small`)!;
	const badge = line.querySelector('.t-badge')!.getBoundingClientRect();
	const box = line.getBoundingClientRect();
	const starts: { row: number; left: number; char: string }[] = [];
	const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	let dot: DOMRect | undefined;
	for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
		for (let at = 0; at < node.data.length; at++) {
			if (!node.data[at].trim()) continue;
			range.setStart(node, at);
			range.setEnd(node, at + 1);
			const letter = range.getBoundingClientRect();
			if (node.data[at] === '·') dot = letter;
			const row = Math.floor((letter.top + letter.height / 2 - box.top) / 18);
			const one = starts.find((each) => each.row === row);
			if (!one) starts.push({ row, left: letter.left, char: node.data[at] });
			else if (letter.left < one.left) Object.assign(one, { left: letter.left, char: node.data[at] });
		}
	}
	return {
		lines: badge.height / 18,
		starts: starts.map((one) => one.char),
		beside: dot && { after: dot.left >= badge.right, first: Math.round(dot.top - badge.top) < 18 }
	};
};

for (const theme of behaviorThemes) {
	describe(`a status without fill too long for its row (${theme})`, () => {
		it.each([390, 320])('wraps inside its row at %i, at its side and in the second line', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 3000, props: { long: '1' } });
			try {
				for (const id of ['plain', 'dl-plain']) {
					const found = await page.raw.evaluate(status, id);
					expect(found.height, id).toBeGreaterThanOrEqual(36);
					expect(found.parted, id).toBe(0);
				}
				for (const id of ['small-plain', 'small-word']) expect((await page.raw.evaluate(second, id)).lines, id).toBeGreaterThanOrEqual(2);
				expect(await page.raw.evaluate(out, ['plain', 'dl-plain', 'small-plain', 'small-date', 'small-text', 'small-word'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('keeps the date beside it at %i, so no line starts with a dot', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 3000, props: { long: '1' } });
			try {
				for (const id of ['small-date', 'small-text']) {
					const { lines, starts, beside } = await page.raw.evaluate(second, id);
					expect(lines, id).toBeGreaterThanOrEqual(2);
					expect(starts, id).not.toContain('·');
					expect(beside, id).toEqual({ after: true, first: true });
					// The date is read after the whole status, with its dot
					expect(await page.raw.locator(`#${id} .t-row`).ariaSnapshot(), id).toMatch(/del pago.*· 10:41/);
				}
			} finally {
				await page.close();
			}
		});
	});
}

/** Where the date after a status of a second line is painted: at its side, by its first line. */
const dated = (id: string) => {
	const line = document.querySelector(`#${id} small`)!;
	const badge = line.querySelector('.t-badge')!.getBoundingClientRect();
	const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
		const at = node.data.indexOf('·');
		if (at < 0) continue;
		range.setStart(node, at);
		range.setEnd(node, at + 1);
		const dot = range.getBoundingClientRect();
		return { after: dot.left >= badge.right - 0.5, first: dot.top - badge.top < 18 };
	}
};

/** Whether a status is cut with its ellipsis, and how tall it is. */
const cutAt = (id: string) => {
	const badge = document.querySelector(`#${id} .t-badge`)!;
	return { height: badge.getBoundingClientRect().height, cut: getComputedStyle(badge).textOverflow === 'ellipsis' && badge.scrollWidth > badge.clientWidth };
};

for (const theme of behaviorThemes) {
	describe(`a status with fill in a second line with what follows it (${theme})`, () => {
		it.each([390, 320])('keeps the date beside it at %i when both fit', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000 });
			try {
				for (const id of ['fill-date', 'fill-text', 'bare-date', 'bare-text', 'line-small-fill']) {
					expect(await page.raw.evaluate(dated, id), id).toEqual({ after: true, first: true });
					expect((await page.raw.evaluate(cutAt, id)).cut, id).toBe(false);
				}
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('is cut at %i with the date in its own span beside it', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				for (const id of ['fill-date', 'bare-date', 'line-small-fill']) {
					expect(await page.raw.evaluate(cutAt, id), id).toEqual({ height: 24, cut: true });
					expect(await page.raw.evaluate(dated, id), id).toEqual({ after: true, first: true });
				}
				expect(await page.raw.evaluate(out, ['fill-date', 'bare-date', 'line-small-fill'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('is cut inside its row at %i with the date written after it, which goes below', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				for (const id of ['fill-text', 'bare-text']) expect(await page.raw.evaluate(cutAt, id), id).toEqual({ height: 24, cut: true });
				expect(await page.raw.evaluate(out, ['fill-text', 'bare-text'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of behaviorThemes) {
	describe(`a fixed row with a status without fill in its second line (${theme})`, () => {
		it.each([390, 320])('keeps that line in one at %i, inside the row', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				// The line cuts what it holds, so it is its own box that stays in the row
				expect((await page.raw.evaluate(out, ['fixed'])).page).toBe(width);
				const line = await page.raw.locator('#fixed small').evaluate((el) => {
					const box = el.getBoundingClientRect();
					return { height: box.height, past: Math.max(0, box.right - el.closest('.t-row')!.getBoundingClientRect().right), cuts: getComputedStyle(el).overflowX };
				});
				expect(line).toEqual({ height: 18, past: 0, cuts: 'hidden' });
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of behaviorThemes) {
	describe(`a value wider than its data row (${theme})`, () => {
		// A value is not parted: what it is wider than is out of the rows' rule. These are the widths it and its name had before it
		it.each([
			{ width: 390, name: 29, value: 245 },
			{ width: 320, name: 21, value: 183 }
		])('still gives way beside the name at $width', async ({ width, name, value }) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				const found = await page.raw.evaluate(() => {
					const [name, value] = [...document.querySelectorAll('#value .t-dl-row > span')].map((one) => one.getBoundingClientRect().width);
					return { name, value };
				});
				expect(Math.abs(found.name - name), `name ${found.name}`).toBeLessThanOrEqual(1);
				expect(Math.abs(found.value - value), `value ${found.value}`).toBeLessThanOrEqual(1);
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of behaviorThemes) {
	describe(`a date after a status without fill in a data row (${theme})`, () => {
		it.each([390, 320])('stays beside it at %i, inside the row', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				expect(await page.raw.evaluate(dated, 'dl-small-date')).toEqual({ after: true, first: true });
				// Level with the first line of the status, not under it
				const below = await page.raw.evaluate(() => {
					const line = document.querySelector('#dl-small-date small')!;
					const [status, date] = ['.t-badge', ':scope > span:last-child'].map((part) => {
						const text = document.createRange();
						const node = [...line.querySelector(part)!.childNodes].filter((one) => one.nodeType === 3 && one.textContent!.trim()).at(-1)!;
						text.selectNodeContents(node);
						return text.getClientRects()[0].top;
					});
					return date - status;
				});
				expect(Math.abs(below), `${below}`).toBeLessThanOrEqual(0.5);
				expect(await page.raw.evaluate(out, ['dl-small-date', 'dl-small-plain', 'dl-small-fill'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});
	});
}

/** Where the symbol of the status of a case sits in it. */
const symbol = (id: string) => {
	const badge = document.querySelector(`#${id} .t-badge`)!;
	const box = badge.getBoundingClientRect();
	const drawing = badge.querySelector('.t-ico')!.getBoundingClientRect();
	return { symbol: [Math.round(drawing.left - box.left), Math.round(drawing.top - box.top)], height: box.height };
};

for (const theme of behaviorThemes) {
	describe(`a long status or a long word in the other places of a row (${theme})`, () => {
		it.each([390, 320])('keeps the symbol of a status with fill in its place at %i in a second line', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				for (const id of ['small-fill', 'fill-date', 'dl-small-fill', 'line-small-fill']) expect(await page.raw.evaluate(symbol, id), id).toEqual({ symbol: [7, 4], height: 24 });
				expect(await page.raw.evaluate(out, ['small-fill', 'dl-small-fill', 'line-small-fill'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('keeps the symbol of a status without fill by its first line at %i, wherever it is', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				const ids = ['plain', 'dl-plain', 'line-plain', 'small-plain', 'small-date', 'dl-small-plain', 'dl-small-date', 'line-small-plain'];
				for (const id of ids) {
					const found = await page.raw.evaluate(symbol, id);
					expect(found.symbol, id).toEqual([0, 1]);
					expect(found.height, id).toBeGreaterThanOrEqual(36);
				}
				expect(await page.raw.evaluate(out, ids)).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('leaves the name of a row that opens its words at %i, and cuts the status', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				const { parted, cut, apart } = await page.raw.evaluate(status, 'open-fill');
				expect({ parted, cut, apart }).toEqual({ parted: 0, cut: true, apart: 12 });
				expect(await page.raw.evaluate(out, ['open-fill'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});

		it.each([390, 320])('breaks a long word in the foot of a field with no name at %i', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				expect(await page.raw.evaluate(out, ['foot'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});
	});

	describe(`a name with a very long word beside a long status (${theme})`, () => {
		// 128 of it, or, in a screen too narrow for that, what leaves the rest of the row its room
		it.each([
			{ width: 390, floor: 128 },
			{ width: 320, floor: 108 }
		])('keeps $floor of it at $width, and the status is cut', async ({ width, floor }) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 4000, props: { long: '1' } });
			try {
				const found: Record<string, unknown> = {};
				for (const id of ['word-fill', 'word-dl', 'word-line']) {
					found[id] = await page.raw.evaluate((id) => {
						const name = document.querySelector(`#${id} :is(.t-row, .t-dl-row, .t-line) > span:not([class])`)!;
						const badge = document.querySelector(`#${id} .t-badge`)!;
						return { name: Math.round(name.getBoundingClientRect().width), cut: badge.scrollWidth > badge.clientWidth };
					}, id);
				}
				const one = { name: floor, cut: true };
				expect(found).toEqual({ 'word-fill': one, 'word-dl': one, 'word-line': one });
				expect(await page.raw.evaluate(out, ['word-fill', 'word-dl', 'word-line'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});
	});
}

/** Where the text of a name, its value and its arrow are painted in a data row, and what passes what is at its side. */
const shared = (ids: string[]) =>
	ids.flatMap((id) => {
		const row = document.querySelector(`#${id} .t-dl-row`)!;
		const [name, value] = [...row.querySelectorAll(':scope > span')];
		const arrow = row.querySelector(':scope > .t-ico')?.getBoundingClientRect();
		const painted = (part: Element) => {
			const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
			const range = document.createRange();
			const lines: DOMRect[] = [];
			for (let node = walker.nextNode(); node; node = walker.nextNode()) {
				range.selectNodeContents(node);
				lines.push(...range.getClientRects());
			}
			return { left: Math.min(...lines.map((line) => line.left)), right: Math.max(...lines.map((line) => line.right)) };
		};
		const found: string[] = [];
		const end = arrow ? arrow.left : row.getBoundingClientRect().right;
		if (painted(name).right > painted(value).left + 0.5) found.push(`${id} name over value ${Math.round(painted(name).right - painted(value).left)}`);
		if (painted(value).right > end + 0.5) found.push(`${id} value over ${arrow ? 'arrow' : 'edge'} ${Math.round(painted(value).right - end)}`);
		return found;
	});

for (const theme of behaviorThemes) {
	describe(`a value with a word wider than its part of the row (${theme})`, () => {
		it.each([390, 320])('breaks inside its part at %i, beside its name and its arrow, so the screen does not widen', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 5000, props: { long: '1' } });
			try {
				const ids = ['value', 'value-bare', 'value-two', 'value-two-bare', 'both', 'both-bare', 'both-two', 'both-two-bare'];
				expect(await page.raw.evaluate(out, ids)).toEqual({ past: [], page: width });
				expect(await page.raw.evaluate(shared, ids)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	});
}

/** The status of the second line of a fixed row: the height of its line, whether it ends in an ellipsis and where its symbol and what follows it are. */
const fixed = (id: string) => {
	const line = document.querySelector(`#${id} small`)!;
	const badge = line.querySelector('.t-badge')!;
	const box = badge.getBoundingClientRect();
	const drawing = badge.querySelector('.t-ico')!.getBoundingClientRect();
	const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	let date: { after: boolean; inside: boolean } | undefined;
	for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
		const at = node.data.indexOf('·');
		if (at < 0) continue;
		range.setStart(node, at);
		range.setEnd(node, node.data.trimEnd().length);
		const painted = range.getBoundingClientRect();
		date = { after: painted.left >= box.right - 0.5, inside: painted.right <= line.getBoundingClientRect().right + 0.5 && painted.height < 30 };
	}
	return {
		line: line.getBoundingClientRect().height,
		cut: getComputedStyle(badge).textOverflow === 'ellipsis' && badge.scrollWidth > badge.clientWidth,
		symbol: [Math.round(drawing.left - box.left), Math.round(drawing.top - box.top)],
		date
	};
};

for (const theme of behaviorThemes) {
	describe(`a status without fill too long for the line of a fixed row (${theme})`, () => {
		it.each([390, 320])('ends in an ellipsis at %i, with its symbol in its place and the date beside it', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 5000, props: { long: '1' } });
			try {
				const one = { line: 18, cut: true, symbol: [0, 1] };
				expect(await page.raw.evaluate(fixed, 'fixed')).toEqual({ ...one, date: undefined });
				for (const id of ['fixed-date', 'fixed-text']) expect(await page.raw.evaluate(fixed, id), id).toEqual({ ...one, date: { after: true, inside: true } });
				expect((await page.raw.evaluate(out, ['fixed', 'fixed-date', 'fixed-text'])).page).toBe(width);
				// What is cut is still read whole
				await page.raw.locator('.telar > div').evaluateAll((all) => all.forEach((each) => ((each as HTMLElement).hidden = false)));
				expect(await page.raw.locator('#fixed-date .t-row').ariaSnapshot()).toMatch(/del pago.*· 10:41/);
			} finally {
				await page.close();
			}
		});
	});
}

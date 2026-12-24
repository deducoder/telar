import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** The height of each case and the top and height of each of its parts. */
const boxes = (ids: string[]) =>
	Object.fromEntries(
		ids.map((id) => {
			const host = document.querySelector(`#${id}`)!;
			const top = host.getBoundingClientRect().top;
			const parts = [...host.querySelectorAll('span, small, b, label, button, legend, p, input')].map((part) => {
				const box = part.getBoundingClientRect();
				return [Math.round(box.top - top), Math.round(box.height)];
			});
			return [host.id, [Math.round(host.getBoundingClientRect().height), ...parts]];
		})
	);

/** A control beside a text, which the text must give way to: its width and what its own text would take. */
const beside = () =>
	['#label-row button', '#count .t-field-foot > .t-help'].map((selector) => {
		const control = document.querySelector<HTMLElement>(selector)!;
		const width = control.getBoundingClientRect().width;
		control.style.width = 'max-content';
		const natural = control.getBoundingClientRect().width;
		control.style.width = '';
		return Math.round(width - natural);
	});

/** A row, a data row, a line or a field where everything fits: the same at both widths but for the ones named. */
const FITS = {
	one: [52, [14, 24]],
	two: [72, [15, 42], [39, 18]],
	text: [52],
	photo: [72, [12, 48], [15, 42], [39, 18]],
	open: [72, [15, 42], [39, 18]],
	dl: [64, [20, 24], [20, 24]],
	'dl-two': [84, [8, 68], [20, 44], [20, 24], [46, 18]],
	label: [80, [0, 20], [1, 18], [28, 52]],
	'label-row': [84, [0, 20], [-8, 36], [32, 52]],
	count: [106, [0, 20], [28, 52], [88, 18], [88, 18]],
	error: [106, [0, 20], [28, 52], [88, 18]],
	center: [18, [0, 18]],
	legend: [56, [0, 26], [38, 18]],
	rep: [14, [-4, 18]],
	fill: [52, [14, 24], [14, 24]],
	plain: [52, [14, 24], [17, 18]],
	'small-fill': [73, [12, 49], [36, 25], [36, 24]],
	'small-plain': [72, [15, 42], [39, 18], [39, 18]],
	'small-date': [72, [15, 42], [39, 18], [39, 18], [39, 18]],
	'small-text': [72, [15, 42], [39, 18], [39, 18]],
	'small-word': [72, [15, 42], [39, 18], [39, 18]]
};

/** What takes more lines in a narrow screen, beside its status. */
const AT = {
	390: {
		'fill-link': [72, [15, 42], [39, 18], [24, 24]],
		'dl-fill': [64, [20, 24], [20, 24]],
		'dl-plain': [84, [20, 44], [20, 24], [46, 18], [33, 18]],
		line: [64, [8, 48], [20, 24], [20, 24], [22, 20]]
	},
	320: {
		'fill-link': [90, [12, 66], [60, 18], [33, 24]],
		'dl-fill': [88, [20, 48], [32, 24]],
		'dl-plain': [108, [20, 68], [20, 48], [70, 18], [45, 18]],
		line: [88, [8, 72], [20, 48], [32, 24], [34, 20]]
	}
};

for (const theme of behaviorThemes) {
	describe(`a row or a field whose text fits (${theme})`, () => {
		it.each([390, 320] as const)('keeps its boxes at %i', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 3000 });
			try {
				const expected = { ...FITS, ...AT[width] };
				expect(await page.raw.evaluate(boxes, Object.keys(expected))).toEqual(expected);
				expect(await page.raw.evaluate(beside)).toEqual([0, 0]);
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

		it.each([390, 320])('gives way to the button beside a name and to the count beside a help at %i', async (width) => {
			const page = await openFixture('RowWrapFixture', { theme, width, height: 3000, props: { long: '1' } });
			try {
				expect(await page.raw.evaluate(beside)).toEqual([0, 0]);
			} finally {
				await page.close();
			}
		});
	});
}

/** A status at the side of a name: its box, what parts them, whether the name keeps its words whole and whether the status is cut. */
const status = (id: string) => {
	const host = document.querySelector(`#${id} :is(.t-row, .t-dl-row, .t-line)`)!;
	const name = host.querySelector<HTMLElement>(':scope > span:not([class])')!;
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
				// Without its symbol it takes less, and in the wider screen it fits
				for (const [id, cut] of [['fill-text', true], ['bare-text', width === 320]] as const) expect(await page.raw.evaluate(cutAt, id), id).toEqual({ height: 24, cut });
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
				expect(await page.raw.evaluate(out, ['dl-small-date', 'dl-small-plain', 'dl-small-fill'])).toEqual({ past: [], page: width });
			} finally {
				await page.close();
			}
		});
	});
}

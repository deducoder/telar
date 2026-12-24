import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** The height of each case and the top and height of each of its parts. */
const boxes = () =>
	Object.fromEntries(
		[...document.querySelectorAll('.telar > div')].map((host) => {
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
				expect(await page.raw.evaluate(boxes)).toEqual({ ...FITS, ...AT[width] });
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

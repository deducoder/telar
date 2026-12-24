import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`long words in a two-line row and the footer (${theme})`, () => {
		it('wraps them anywhere, so the screen does not widen', async () => {
			const page = await openFixture('WrapFixture', { theme, width: 360, height: 760 });
			try {
				for (const selector of ['#small', '#brand', '#about', '#rights']) {
					expect((await page.style(selector, ['overflowWrap'])).overflowWrap, selector).toBe('anywhere');
				}
				const widest = await page.evaluate(() => document.documentElement.scrollWidth);
				expect(widest).toBeLessThanOrEqual(360);
				for (const selector of ['#row', '#foot', '#rights']) {
					const box = await page.rect(selector);
					expect(box.right, selector).toBeLessThanOrEqual(360);
				}
			} finally {
				await page.close();
			}
		});
	});
}

describe('long words in the rows of a choice, a switch and a checkbox', () => {
	it.each([390, 320])('break inside their row and are read whole, so the control stays and the page does not widen (%i)', async (width) => {
		const page = await openFixture('WrapRowsFixture', { width, height: 760 });
		try {
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			const out = await page.raw.evaluate(() =>
				[...document.querySelectorAll('.t-line, .t-checkline, .t-dl-row')].flatMap((row, at) => {
					const box = row.getBoundingClientRect();
					const control = row.querySelector(':scope > input, :scope > .t-ico')!.getBoundingClientRect();
					const wrong = control.right > box.right || control.left < box.left ? [`${at} control`] : [];
					const words = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
					while (words.nextNode()) {
						const range = document.createRange();
						range.selectNodeContents(words.currentNode);
						// Where the text ends: before its control, or before the edge of its row when the control goes first
						const end = control.left > box.left + 40 ? control.left : box.right;
						for (const line of range.getClientRects()) if (line.right > end + 0.5) wrong.push(`${at} ${words.currentNode.textContent!.slice(0, 20)} ${line.right} > ${end}`);
					}
					return wrong;
				})
			);
			expect(out).toEqual([]);
			// What a clip of its own would hide
			const cut = await page.raw.evaluate(() => [...document.querySelectorAll('.t-line-error.is-on > span')].map((one) => [one.scrollWidth - one.clientWidth, one.scrollHeight - one.clientHeight]));
			expect(cut).toEqual([[0, 0], [0, 0]]);
			expect(await page.raw.locator('.t-line, .t-checkline, .t-dl-row').count()).toBe(12);
		} finally {
			await page.close();
		}
	});
});

for (const theme of behaviorThemes) {
	describe(`long words in a two-line row and the footer (${theme})`, () => {
		it('wraps them anywhere, so the screen does not widen', async () => {
			const page = await openFixture('WrapFixture', { theme, width: 360, height: 760 });
			try {
				for (const selector of ['#small', '#brand', '#about', '#rights']) {
					expect((await page.style(selector, ['overflowWrap'])).overflowWrap, selector).toBe('anywhere');
				}
				const widest = await page.evaluate(() => document.documentElement.scrollWidth);
				expect(widest).toBeLessThanOrEqual(360);
				for (const selector of ['#row', '#foot', '#rights']) {
					const box = await page.rect(selector);
					expect(box.right, selector).toBeLessThanOrEqual(360);
				}
			} finally {
				await page.close();
			}
		});
	});
}

/** The height of a card and the width and height of each of its parts. */
const boxes = (ids: string[]) =>
	Object.fromEntries(
		ids.map((id) => {
			const card = document.querySelector(`#${id} .t-card`)!;
			const parts = card.querySelectorAll('h4, p, .t-card-head > div > span, .t-help, .t-total > div');
			// The label of a total is as wide as its text, so only its height is a measure of the card
			const size = (one: Element) => (one.matches('.t-total > div') ? [one.getBoundingClientRect().height] : [one.getBoundingClientRect().width, one.getBoundingClientRect().height]).map(Math.round);
			return [id, [size(card), ...[...parts].map(size)]];
		})
	);

for (const theme of behaviorThemes) {
	describe(`a card whose text fits (${theme})`, () => {
		it.each([390, 320])('keeps its boxes at %i', async (width) => {
			const page = await openFixture('CardWrapFixture', { theme, width, height: 760 });
			try {
				const found = await page.raw.evaluate(boxes, ['comp', 'hand', 'help', 'total']);
				// The card is as wide as the screen less its 16 at each side, and what it holds less its 20; the options take 52 of the head
				const card = width - 32;
				const inner = card - 40;
				const head = inner - 52;
				expect(found).toEqual({
					comp: [[card, 122], [head, 24], [head, 18], [inner, 24]],
					hand: [[card, 104], [inner, 24], [inner, 24]],
					help: [[card, 102], [inner, 24], [inner, 18]],
					total: [[card, 252], [inner, 24], [inner, 22], [22]]
				});
			} finally {
				await page.close();
			}
		});
	});
}

/** Where the text of each part ends, the inner edge of its card and where its options start. A line that ends in an ellipsis ends at its box. */
const ends = ([ids, parts]: [string[], string]) =>
	ids.flatMap((id) => {
		const card = document.querySelector(`#${id} .t-card`)!;
		const options = card.querySelector('.t-iconbtn');
		return [...card.querySelectorAll(parts)].map((part) => {
			const text = document.createRange();
			text.selectNodeContents(part);
			const cut = getComputedStyle(part).textOverflow === 'ellipsis';
			const right = cut ? part.getBoundingClientRect().right : Math.max(...[...text.getClientRects()].map((one) => one.right));
			// Only the head shares its width with the options
			const edge = options && part.closest('.t-card-head') ? options.getBoundingClientRect().left : card.getBoundingClientRect().right - 20;
			return { part: `${id} ${part.tagName}`, right: Math.round(right), edge: Math.round(edge) };
		});
	});

for (const theme of behaviorThemes) {
	describe(`a word wider than its card (${theme})`, () => {
		const cases = [
			{ where: 'the title and the content', ids: ['comp', 'hand'], parts: 'h4, .t-card-head span, p' },
			{ where: 'the content, the help and the total of a fixed card', ids: ['fixed-content', 'fixed-help', 'fixed-total'], parts: 'p, .t-help, .t-total > div > span' },
			{ where: 'the detail, the help, the summary and the total', ids: ['detail', 'help', 'summary', 'total'], parts: '.t-card-head span, .t-help, .t-card-sum, .t-total > div > span' }
		];
		for (const { where, ids, parts } of cases) {
			it.each([390, 320])(`breaks in ${where} at %i, so the screen does not widen`, async (width) => {
				const page = await openFixture('CardWrapFixture', { theme, width, height: 760, props: { long: '1' } });
				try {
					const found = await page.raw.evaluate(ends, [ids, parts] as [string[], string]);
					expect(found.length).toBeGreaterThanOrEqual(ids.length);
					expect(found.filter(({ right, edge }) => right > edge)).toEqual([]);
					// The whole page holds every case, so its width is read with only these cards on it
					const widest = await page.raw.evaluate((shown) => {
						for (const one of document.querySelectorAll<HTMLElement>('.telar > div')) one.hidden = !shown.includes(one.id);
						return document.documentElement.scrollWidth;
					}, ids);
					expect(widest).toBeLessThanOrEqual(width);
				} finally {
					await page.close();
				}
			});
		}
	});
}

for (const theme of behaviorThemes) {
	describe(`the name of a card that sells (${theme})`, () => {
		it.each([390, 320])('stays in its two lines and inside its card at %i, with a long word or a name that fit', async (width) => {
			for (const props of [{}, { long: '1' }] as Record<string, string>[]) {
				const page = await openFixture('CardWrapFixture', { theme, width, height: 900, props });
				try {
					const name = await page.raw.locator('#sell h4').evaluate((el) => ({ width: el.clientWidth, height: el.clientHeight, past: el.scrollWidth - el.clientWidth }));
					expect(name, JSON.stringify(props)).toEqual({ width: 130, height: 48, past: 0 });
				} finally {
					await page.close();
				}
			}
		});
	});
}

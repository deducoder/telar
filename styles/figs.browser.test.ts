import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** How each list of figures is laid out in a place of this width: how many go in each line, and whether each value is whole, in its size and inside its own column. */
async function layout(width: number) {
	const page = await openFixture('FigsFixture', { width: 1100, height: 1200, theme: behaviorThemes[0], props: { width: String(width) } });
	try {
		return await page.raw.evaluate(() =>
			Object.fromEntries(
				[...document.querySelectorAll('.t-figs')].map((list) => {
					const place = list.getBoundingClientRect();
					const lines = new Map<number, number>();
					let whole = true;
					for (const figure of list.children) {
						const box = figure.getBoundingClientRect();
						lines.set(Math.round(box.top), (lines.get(Math.round(box.top)) ?? 0) + 1);
						const value = figure.querySelector('dd')!;
						const text = document.createRange();
						text.selectNodeContents(value);
						const drawn = text.getBoundingClientRect();
						if (drawn.right > box.right + 0.5 || drawn.right > place.right + 0.5 || text.getClientRects().length !== 1 || getComputedStyle(value).fontSize !== '24px') whole = false;
					}
					return [list.id, { lines: [...lines.values()], whole }];
				})
			)
		);
	} finally {
		await page.close();
	}
}

describe('figures with their names', () => {
	it('puts up to three figures in one line', async () => {
		const found = await layout(358);
		expect([found.one, found.two, found.three].map((one) => one.lines)).toEqual([[1], [2], [3]]);
	});

	it('takes a figure that does not fit next to the others whole to the next line, never cut or smaller', async () => {
		const phone = await layout(358);
		expect(phone['long-three']).toEqual({ lines: [2, 1], whole: true });
		const narrow = await layout(300);
		expect(narrow['long-two']).toEqual({ lines: [1, 1], whole: true });
		expect(narrow['long-three']).toEqual({ lines: [1, 1, 1], whole: true });
		const wide = await layout(600);
		expect(wide['long-three']).toEqual({ lines: [3], whole: true });
	});

	it('puts four figures two per row where they do not fit in one line, and in one line where they do', async () => {
		const phone = await layout(358);
		for (const id of ['four', 'bare-four', 'long-four']) expect(phone[id], id).toEqual({ lines: [2, 2], whole: true });
		// Three long ones fit here and four do not: never three and one
		const middle = await layout(600);
		expect(middle['long-four']).toEqual({ lines: [2, 2], whole: true });
		for (const id of ['four', 'bare-four']) expect(middle[id], id).toEqual({ lines: [4], whole: true });
		const wide = await layout(800);
		expect(wide['long-four']).toEqual({ lines: [4], whole: true });
	});

	it('shares its line in equal columns 16 apart, each value in 24/32 at 500 under its label in 13/18', async () => {
		const page = await openFixture('FigsFixture', { width: 390, height: 1200, theme: behaviorThemes[0] });
		try {
			const figures = await page.raw.locator('#three > div').evaluateAll((all) =>
				all.map((one) => {
					const [label, value] = [one.querySelector('dt')!, one.querySelector('dd')!];
					const [l, v] = [getComputedStyle(label), getComputedStyle(value)];
					const { left, width } = one.getBoundingClientRect();
					return { left, width, above: label.getBoundingClientRect().bottom <= value.getBoundingClientRect().top, label: `${l.fontSize}/${l.lineHeight}`, value: `${v.fontWeight} ${v.fontSize}/${v.lineHeight}`, numbers: v.fontVariantNumeric };
				})
			);
			expect(figures).toHaveLength(3);
			for (const [at, figure] of figures.entries()) {
				expect(figure).toMatchObject({ above: true, label: '13px/18px', value: '500 24px/32px', numbers: 'tabular-nums' });
				expect(figure.width).toBeCloseTo(figures[0].width, 0);
				if (at) expect(figure.left - figures[at - 1].left - figures[at - 1].width).toBeCloseTo(16, 0);
			}
		} finally {
			await page.close();
		}
	});

	it('draws the change of a figure in gray under its value, and keeps the values of a line at the same height', async () => {
		const page = await openFixture('FigsFixture', { width: 390, height: 1200, theme: behaviorThemes[0] });
		try {
			const name = await page.style('#change dt', ['color']);
			expect(await page.style('#change .t-figs-change', ['fontSize', 'lineHeight', 'fontWeight', 'color'])).toEqual({ fontSize: '13px', lineHeight: '18px', fontWeight: '400', color: name.color });
			const values = await page.raw.locator('#change dt + dd').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().top));
			expect(values[1]).toBe(values[0]);
			const [value, change] = [await page.rect('#change dt + dd'), await page.rect('#change .t-figs-change')];
			expect(change.top - value.bottom).toBe(4);
		} finally {
			await page.close();
		}
	});
});

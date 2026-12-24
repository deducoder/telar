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
});

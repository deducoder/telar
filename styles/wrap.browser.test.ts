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

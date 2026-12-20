import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const column = (width: number, theme: string) =>
	openFixture('ReadFixture', { theme, width, height: 900 }).then(async (page) => {
		try {
			return await page.raw.evaluate(() => {
				const box = (id: string) => document.querySelector(id)!.getBoundingClientRect();
				const text = box('#para');
				return { left: Math.round(text.left), right: Math.round(innerWidth - text.right), width: Math.round(text.width) };
			});
		} finally {
			await page.close();
		}
	});

for (const theme of behaviorThemes) {
	describe(`a page for reading (${theme})`, () => {
		it('keeps its text in a centered column no wider than 640 on a wide screen', async () => {
			const wide = await column(1440, theme);
			expect(wide.width).toBe(640);
			expect(wide.left).toBe(wide.right);
		});

		it('leaves the margin of the other pages on a phone', async () => {
			expect(await column(390, theme)).toEqual({ left: 16, right: 16, width: 358 });
		});

		it('separates its head, its sections and its foot by the same space', async () => {
			const page = await openFixture('ReadFixture', { theme, width: 390, height: 900 });
			try {
				const gaps = await page.raw.evaluate(() => {
					const box = (id: string) => document.querySelector(id)!.getBoundingClientRect();
					return [box('#one').top - box('#head').bottom, box('#two').top - box('#one').bottom, box('#foot').top - box('#two').bottom].map(Math.round);
				});
				expect(new Set(gaps).size, String(gaps)).toBe(1);
				expect(gaps[0]).toBeGreaterThan(0);
			} finally {
				await page.close();
			}
		});

		it('indents a list of the legal text, with the size and line of its paragraphs and a space between its points', async () => {
			const page = await openFixture('ReadFixture', { theme, width: 390, height: 900 });
			try {
				const list = await page.raw.evaluate(() => {
					const p = document.querySelector('#para')!, items = document.querySelectorAll('#list li');
					const ps = getComputedStyle(p), ls = getComputedStyle(items[0]);
					return {
						indent: Math.round(items[0].getBoundingClientRect().left - p.getBoundingClientRect().left),
						type: [ls.fontSize === ps.fontSize, ls.lineHeight === ps.lineHeight, ls.fontFamily === ps.fontFamily, ls.color === ps.color],
						between: Math.round(items[1].getBoundingClientRect().top - items[0].getBoundingClientRect().bottom),
						afterText: Math.round(items[0].getBoundingClientRect().top - p.getBoundingClientRect().bottom)
					};
				});
				expect(list.indent).toBeGreaterThan(0);
				expect(list.type).toEqual([true, true, true, true]);
				expect(list.between).toBe(8);
				expect(list.afterText).toBe(8);
			} finally {
				await page.close();
			}
		});
	});
}

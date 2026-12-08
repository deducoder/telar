import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// The add button (`t-add`): «Agregar…» as a small tertiary with its «+», centered under what grows
const LONG = 'Agregar otro elemento con un nombre largo';

for (const theme of behaviorThemes) {
	describe(`the add button (${theme})`, () => {
		it('goes centered under the list as a small tertiary of 44, with its «+» inside it at the left of the label', async () => {
			const page = await openFixture('AddFixture', { width: 390, height: 844, touch: true, theme });
			try {
				const list = await page.rect('#list');
				const add = await page.rect('#below .t-add > .t-btn');
				const plus = await page.rect('#below .t-add > .t-btn > .t-ico');
				expect(Math.abs(add.left + add.width / 2 - (list.left + list.width / 2))).toBeLessThanOrEqual(1);
				expect(Math.round(add.height)).toBe(44);
				const look = await page.style('#below .t-add > .t-btn', ['backgroundColor', 'borderTopColor']);
				expect(look.backgroundColor).toBe('rgba(0, 0, 0, 0)');
				expect(look.borderTopColor).toBe('rgba(0, 0, 0, 0)');
				expect(plus.left).toBeGreaterThan(add.left);
				expect(plus.left).toBeGreaterThanOrEqual(list.left);
			} finally {
				await page.close();
			}
		});

		it('breaks a long label into lines that stay centered inside the content on a phone of 320', async () => {
			const page = await openFixture('AddFixture', { width: 320, height: 700, touch: true, theme, props: { label: LONG } });
			try {
				const list = await page.rect('#list');
				const add = await page.rect('#below .t-add > .t-btn');
				const plus = await page.rect('#below .t-add > .t-btn > .t-ico');
				expect(add.left).toBeGreaterThanOrEqual(list.left - 0.5);
				expect(add.right).toBeLessThanOrEqual(list.right + 0.5);
				expect(Math.abs(add.left + add.width / 2 - (list.left + list.width / 2))).toBeLessThanOrEqual(1);
				expect(await page.evaluate(() => getComputedStyle(document.querySelector('#below .t-add > .t-btn')!).textAlign)).toBe('center');
				expect(add.height).toBeGreaterThanOrEqual(64);
				// The «+» sits on the first line, not in the middle of the block
				expect(Math.abs(plus.top + plus.height / 2 - (add.top + 10 + 12))).toBeLessThanOrEqual(1);
				// and right before its first word, 8 from it, not at the edge of the button
				const first = await page.evaluate(() => {
					const text = [...document.querySelector('#below .t-add > .t-btn')!.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim())!;
					const range = document.createRange();
					range.setStart(text, text.textContent!.indexOf('A'));
					range.setEnd(text, text.textContent!.indexOf('A') + 1);
					return range.getBoundingClientRect().left;
				});
				expect(Math.round(first - plus.right)).toBe(8);
			} finally {
				await page.close();
			}
		});
	});
}

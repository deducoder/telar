import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the place a removed row leaves (${theme})`, () => {
		const open = () => openFixture('RemovedPlaceCssFixture', { theme, width: 390, height: 844 });

		it('is as large as the row it replaces, dashed, with what was removed dimmed and Deshacer as a small tertiary at the edge of its content', async () => {
			const page = await open();
			try {
				const row = await page.rect('#row');
				const gap = await page.rect('#gap');
				const undo = await page.rect('#undo');
				expect(gap.height).toBe(row.height);
				expect(gap.width).toBe(row.width);
				const look = await page.raw.evaluate(() => {
					const gap = document.getElementById('gap')!;
					const style = getComputedStyle(gap);
					const undo = document.getElementById('undo')!;
					return {
						outline: style.outlineStyle,
						background: style.backgroundColor,
						dimmed: [...gap.children].filter((el) => el !== undo).map((el) => getComputedStyle(el).opacity),
						undo: getComputedStyle(undo).opacity,
						edge: gap.getBoundingClientRect().right - parseFloat(style.paddingRight)
					};
				});
				expect(look.outline).toBe('dashed');
				expect(look.background).toBe('rgba(0, 0, 0, 0)');
				expect(look.dimmed).toEqual(['0.4', '0.4']);
				expect(look.undo).toBe('1');
				expect(undo.height).toBe(40);
				expect(Math.abs(undo.right - look.edge)).toBeLessThanOrEqual(0.5);
				expect(Math.abs(undo.top + undo.height / 2 - (gap.top + gap.height / 2))).toBeLessThanOrEqual(1);
			} finally {
				await page.close();
			}
		});

		it('keeps the height of its row when Deshacer leaves less room than its menu: what was removed stays on one line and is cut', async () => {
			const page = await open();
			try {
				expect((await page.rect('#narrow-gap')).height).toBe((await page.rect('#narrow-row')).height);
				const name = await page.raw.evaluate(() => {
					const name = document.getElementById('narrow-name')!;
					// One line of the name (24) and one of its detail (18)
					return { height: name.getBoundingClientRect().height, cut: name.scrollWidth > name.clientWidth, ellipsis: getComputedStyle(name).textOverflow };
				});
				expect(name).toEqual({ height: 42, cut: true, ellipsis: 'ellipsis' });
			} finally {
				await page.close();
			}
		});
	});
}

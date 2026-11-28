import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('pills that share the width', () => {
	for (const theme of behaviorThemes) {
		for (const count of ['2', '3', '4']) {
			it(`gives ${count} pills equal parts of the width with 8 between them and the text centered (${theme})`, async () => {
				const page = await openFixture('PillsFixture', { theme, props: { count } });
				try {
					const group = await page.rect('#fill');
					const boxes = await page.evaluate<{ left: number; right: number; width: number; align: string }[]>(`[...document.querySelectorAll('#fill > .t-pill')].map((el) => {
						const b = el.getBoundingClientRect();
						return { left: b.left, right: b.right, width: b.width, align: getComputedStyle(el).justifyContent };
					})`);
					expect(boxes).toHaveLength(Number(count));
					for (const box of boxes) {
						expect(Math.abs(box.width - boxes[0].width)).toBeLessThan(0.5);
						expect(box.align).toBe('center');
					}
					for (let i = 1; i < boxes.length; i++) expect(Math.round(boxes[i].left - boxes[i - 1].right)).toBe(8);
					expect(Math.abs(boxes[boxes.length - 1].right - group.right)).toBeLessThan(0.5);
					expect(Math.abs(boxes[0].left - group.left)).toBeLessThan(0.5);
				} finally {
					await page.close();
				}
			});
		}

		it(`keeps the chosen pill in the accent tint and the plain pills at their own width (${theme})`, async () => {
			const page = await openFixture('PillsFixture', { theme, props: { count: '3' } });
			try {
				const [on, off] = await page.evaluate<string[]>(`['#fill > [aria-pressed="true"]', '#fill > [aria-pressed="false"]'].map((s) => getComputedStyle(document.querySelector(s)).backgroundColor)`);
				expect(on).not.toBe(off);
				const widths = await page.evaluate<number[]>(`[...document.querySelectorAll('#plain > .t-pill')].map((el) => el.getBoundingClientRect().width)`);
				expect(new Set(widths.map(Math.round)).size).toBeGreaterThan(1);
				const total = widths.reduce((a, b) => a + b, 0) + 16;
				expect(total).toBeLessThan(328);
			} finally {
				await page.close();
			}
		});
	}
});

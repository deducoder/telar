import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`data row that opens another sheet (${theme})`, () => {
		const open = () => openFixture('DataRowArrowFixture', { theme, width: 390 });

		it('draws its arrow at 20 with or without a value, and in a row of two lines', async () => {
			const page = await open();
			try {
				for (const id of ['plain', 'value', 'status', 'two']) {
					const arrow = await page.rect(`#${id} > .t-ico`);
					expect([Math.round(arrow.width), Math.round(arrow.height)], id).toEqual([20, 20]);
				}
			} finally {
				await page.close();
			}
		});

		it('puts the value at the right, next to the arrow, and the arrow at the right edge of the row', async () => {
			const page = await open();
			try {
				for (const id of ['plain', 'value', 'status', 'two']) {
					const row = await page.rect(`#${id}`);
					const arrow = await page.rect(`#${id} > .t-ico`);
					expect(Math.round(row.right - arrow.right), id).toBe(8);
				}
				const value = await page.rect('#value .v');
				const arrow = await page.rect('#value > .t-ico');
				expect(Math.round(arrow.left - value.right)).toBe(16);
			} finally {
				await page.close();
			}
		});

		it('puts the status, with its symbol and its name and no fill, before the arrow', async () => {
			const page = await open();
			try {
				const name = await page.rect('#status > span:first-child');
				const badge = await page.rect('#status > .t-badge');
				const arrow = await page.rect('#status > .t-ico');
				expect(badge.left).toBeGreaterThanOrEqual(name.right);
				expect(Math.round(arrow.left - badge.right)).toBe(16);
				expect(await page.evaluate<number>(`document.querySelectorAll('#status > .t-badge > .t-ico').length`)).toBe(1);
				expect(await page.evaluate<string>(`document.querySelector('#status > .t-badge').textContent.trim()`)).toBe('En pausa');
				expect((await page.style('#status > .t-badge', ['backgroundColor'])).backgroundColor).toBe('rgba(0, 0, 0, 0)');
			} finally {
				await page.close();
			}
		});

		it('gives a row of two lines only its arrow, with no value', async () => {
			const page = await open();
			try {
				expect(await page.evaluate<number>(`document.querySelectorAll('#two > :is(.v, .t-badge)').length`)).toBe(0);
				const text = await page.rect('#two > span');
				const arrow = await page.rect('#two > .t-ico');
				expect(Math.round(text.height)).toBe(44);
				expect(arrow.left).toBeGreaterThanOrEqual(text.right);
			} finally {
				await page.close();
			}
		});
	});
}

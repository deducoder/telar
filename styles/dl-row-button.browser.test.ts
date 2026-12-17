import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Box = { left: number; right: number; top: number; bottom: number; width: number; height: number };

for (const theme of behaviorThemes) {
	describe(`a data row with a button at its end (${theme})`, () => {
		const open = () => openFixture('DataRowButtonFixture', { theme, width: 390, height: 844 });

		it('ends the button, the whole area it paints when pressed, at the right edge of the content of the row, centered in its height, the text ending before it', async () => {
			const page = await open();
			try {
				for (const id of ['one', 'two']) {
					const row = await page.rect(`#${id}`);
					const icon = await page.rect(`#${id}-x .t-ico`);
					const text = await page.rect(`#${id} > span`);
					const button = await page.rect(`#${id}-x`);
					const edge = await page.raw.evaluate((id) => {
						const row = document.getElementById(id)!;
						return row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingRight) - parseFloat(getComputedStyle(row).borderRightWidth);
					}, id);
					expect(Math.abs(button.right - edge), id).toBeLessThanOrEqual(0.5);
					expect(icon.right, id).toBeLessThan(button.right);
					expect(Math.abs(button.top + button.height / 2 - (row.top + row.height / 2)), id).toBeLessThanOrEqual(1);
					expect(text.right, id).toBeLessThanOrEqual(button.left);
				}
			} finally {
				await page.close();
			}
		});

		it('wraps a long name at 390 without moving the button or leaving the row', async () => {
			const page = await open();
			try {
				const row = await page.rect('#long');
				const short = await page.rect('#one-x');
				const button = await page.rect('#long-x');
				const text = await page.rect('#long > span');
				expect(text.height).toBeGreaterThan(30);
				expect(text.right).toBeLessThanOrEqual(button.left);
				expect(button.left).toBe(short.left);
				// The whole button stays inside the row
				expect((await page.rect('#long-x .t-ico')).right).toBeLessThanOrEqual(row.right);
				expect(button.right).toBeLessThanOrEqual(row.right);
				expect(await page.evaluate<boolean>(`document.documentElement.scrollWidth <= innerWidth`)).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('gives the button a touch area of 44 and keeps the row as tall as without it', async () => {
			const page = await open();
			try {
				const button = await page.rect('#one-x');
				expect([Math.round(button.width), Math.round(button.height)]).toEqual([44, 44]);
				expect(Math.round((await page.rect('#one')).height)).toBe(Math.round((await page.rect('#one-plain')).height));
				expect(Math.round((await page.rect('#two')).height)).toBe(Math.round((await page.rect('#two-plain')).height));
			} finally {
				await page.close();
			}
		});

		it('acts only through its button: the row shows no hover and a tap on the text does nothing', async () => {
			const page = await open();
			try {
				const before = await page.style('#one', ['backgroundColor']);
				await page.raw.hover('#one > span');
				expect(await page.style('#one', ['backgroundColor'])).toEqual(before);
				await page.raw.click('#one > span');
				expect(await page.evaluate<string>(`document.querySelector('#removed').textContent`)).toBe('');
				await page.raw.click('#one-x');
				expect(await page.evaluate<string>(`document.querySelector('#removed').textContent`)).toBe('Detalle uno');
			} finally {
				await page.close();
			}
		});
	});
}

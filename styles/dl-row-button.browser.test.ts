import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Box = { left: number; right: number; top: number; bottom: number; width: number; height: number };

for (const theme of behaviorThemes) {
	describe(`a data row with a button at its end (${theme})`, () => {
		const open = () => openFixture('DataRowButtonFixture', { theme, width: 390, height: 844 });

		it('puts the button at the right edge like the arrow of a link row, centered in its height, the text ending before it', async () => {
			const page = await open();
			try {
				const arrow = await page.rect('#link > .t-ico');
				for (const id of ['one', 'two']) {
					const row = await page.rect(`#${id}`);
					const icon = await page.rect(`#${id}-x .t-ico`);
					const text = await page.rect(`#${id} > span`);
					const button = await page.rect(`#${id}-x`);
					expect(Math.abs(icon.left + icon.width / 2 - (arrow.left + arrow.width / 2)), id).toBeLessThanOrEqual(1);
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
				// The icon stays inside the row; its 44 touch area reaches into the padding of the group, as the arrow of a link row
				expect((await page.rect('#long-x .t-ico')).right).toBeLessThanOrEqual(row.right);
				expect(button.right).toBeLessThanOrEqual((await page.rect('.t-group')).right);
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

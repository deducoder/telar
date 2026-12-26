import { afterAll, describe, expect, it } from 'vitest';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { closeHarness, openManual } from '../browser/harness';
import { docs } from './manual/docs/qr-code';

afterAll(closeHarness);

describe('the page of QrCode in the manual', () => {
	it('lets a person try the piece: another text, another correction and another size, and a camera reads what is written', async () => {
		const page = await openManual('components/qr-code', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="qr-code"]');
			const tile = demo.locator('.t-qrtile');
			await tile.waitFor();
			const read = async () => {
				// Away from the bar of the page, which covers what scrolls under it
				await tile.evaluate((one) => one.scrollIntoView({ block: 'center', behavior: 'instant' }));
				const png = PNG.sync.read(await tile.screenshot());
				return jsQR(new Uint8ClampedArray(png.data), png.width, png.height, { inversionAttempts: 'dontInvert' })?.data;
			};
			const squares = () => demo.locator('.t-qr').getAttribute('viewBox');
			expect(await read()).toBe('https://ejemplo.com');
			await demo.getByLabel('Texto o enlace').fill('Mañana en Comitán');
			expect(await read()).toBe('Mañana en Comitán');
			const before = await squares();
			await demo.getByText('H', { exact: true }).click();
			expect(await squares()).not.toBe(before);
			expect(await read()).toBe('Mañana en Comitán');
			await demo.getByText('Chico', { exact: true }).click();
			expect((await tile.boundingBox())!.width).toBe(160);
			expect(await read()).toBe('Mañana en Comitán');
			await demo.getByLabel('Texto o enlace').fill('');
			expect(await tile.count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('holds in the example what the table of long texts says for its correction and its size, counted as the QR counts it', async () => {
		const table = docs.sections.find((one) => one.id === 'long-texts')!.blocks.find((block) => block.type === 'table')!;
		const page = await openManual('components/qr-code', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="qr-code"]');
			const field = demo.getByLabel('Texto o enlace');
			await field.waitFor();
			const choose = (name: string) => demo.getByText(name, { exact: true }).click();
			const most = (correction: string, column: 1 | 2) => parseInt(table.rows.find(([level]) => level === correction)![column]);
			for (const [column, size] of [[1, 'Normal'], [2, 'Chico']] as const) {
				await choose(size);
				for (const correction of ['L', 'M', 'Q', 'H']) {
					await choose(correction);
					await field.fill('a'.repeat(300));
					await expect.poll(() => field.inputValue(), { message: `${correction} ${size}` }).toBe('a'.repeat(most(correction, column)));
				}
			}
			// H and Chico: a ñ takes the place of two letters and an emoji the one of four, never cut in half
			await field.fill('ñ'.repeat(180));
			await expect.poll(() => field.inputValue()).toBe('ñ'.repeat(most('H', 2) / 2));
			await field.press('End');
			await page.raw.keyboard.type('a');
			await expect.poll(() => field.inputValue()).toBe('ñ'.repeat(most('H', 2) / 2));
			await field.fill(`a${'🌽'.repeat(40)}`);
			await expect.poll(() => field.inputValue()).toBe(`a${'🌽'.repeat(15)}`);
			// What was written with room for more is cut on choosing one that holds less
			await choose('M');
			await field.fill('b'.repeat(120));
			await choose('H');
			await expect.poll(() => field.inputValue()).toBe('b'.repeat(most('H', 2)));
		} finally {
			await page.close();
		}
	}, 60000);

	it('puts the caption of the example 12 under the tile, from its left, at 15', async () => {
		const page = await openManual('components/qr-code', { width: 390, height: 844, touch: true });
		try {
			const figure = page.raw.locator('[data-demo="with-a-caption"] figure');
			await figure.waitFor();
			expect(
				await figure.evaluate((one) => {
					const tile = one.querySelector('.t-qrtile')!.getBoundingClientRect();
					const caption = one.querySelector('figcaption')!;
					const { top, left } = caption.getBoundingClientRect();
					const { fontSize, lineHeight } = getComputedStyle(caption);
					return [top - tile.bottom, left - tile.left, fontSize, lineHeight];
				})
			).toEqual([12, 0, '15px', '22px']);
		} finally {
			await page.close();
		}
	}, 60000);
});

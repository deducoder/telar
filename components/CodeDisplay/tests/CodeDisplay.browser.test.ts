import { afterAll, describe, expect, it } from 'vitest';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;

describe('CodeDisplay as a QR only', () => {
	for (const theme of behaviorThemes) {
		it(`shows a 200 QR with its destination under it in 13 muted, the pills across and Descargar as the check of the sheet (${theme})`, async () => {
			const page = await openFixture('QrOnlyFixture', { theme, ...phone });
			try {
				const tile = await page.rect('.t-qrtile');
				expect(Math.round(tile.width)).toBe(200);
				const label = await page.style('.t-code--qr > .t-code-l', ['fontSize', 'lineHeight']);
				expect(label.fontSize).toBe('13px');
				const text = await page.rect('.t-code--qr > .t-code-l');
				expect(Math.round(text.top - tile.bottom)).toBe(12);
				const muted = await page.evaluate<string>(`(() => { const e = document.createElement('i'); e.style.color = 'var(--text-muted)'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).color; e.remove(); return c; })()`);
				expect((await page.style('.t-code--qr > .t-code-l', ['color'])).color).toBe(muted);
				const group = await page.rect('#formats');
				const field = await page.rect('.t-sheet .t-field');
				expect(Math.abs(group.width - field.width)).toBeLessThan(1);
				const buttons = await page.evaluate<number>(`document.querySelectorAll('.t-sheet-head .t-iconbtn--primary[aria-label="Descargar"]').length`);
				expect(buttons).toBe(1);
				expect(await page.evaluate<number>(`document.querySelectorAll('.t-code--qr .t-iconbtn, .t-code--qr .val').length`)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it(`keeps the QR dark on its light tile (${theme})`, async () => {
			const page = await openFixture('QrOnlyFixture', { theme, ...phone });
			try {
				const [tile, ink] = await page.evaluate<number[][]>(`(() => {
					const rgb = (c) => c.match(/[\\d.]+/g).slice(0, 3).map(Number);
					return [rgb(getComputedStyle(document.querySelector('.t-qrtile')).backgroundColor), rgb(getComputedStyle(document.querySelector('.t-qrtile g')).fill)];
				})()`);
				const light = (c: number[]) => (c[0] + c[1] + c[2]) / 3;
				expect(light(tile)).toBeGreaterThan(220);
				expect(light(ink)).toBeLessThan(80);
			} finally {
				await page.close();
			}
		});
	}
});

describe('CodeDisplay with the high correction the product prints', () => {
	it('is read by a camera as its value', async () => {
		const page = await openFixture('QrOnlyFixture', { ...phone, props: { correction: 'H' } });
		try {
			expect(await page.evaluate<string>(`document.querySelector('.t-qr').getAttribute('viewBox')`)).toBe('0 0 33 33');
			const png = PNG.sync.read(await page.raw.locator('.t-qrtile').screenshot());
			expect(jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data).toBe('https://negocio.ejemplo/pagina');
		} finally {
			await page.close();
		}
	});
});


describe('CodeDisplay with letters outside of ASCII', () => {
	it.each([
		['a text with accents', 'Café de Comitán'],
		['a text with ñ', 'Mañana en la montaña'],
		['an emoji', '🌽 maíz']
	])('is read by a camera as its value: %s', async (_, value) => {
		const page = await openFixture('QrOnlyFixture', { ...phone, props: { value } });
		try {
			const png = PNG.sync.read(await page.raw.locator('.t-qrtile').screenshot());
			expect(jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data).toBe(value);
		} finally {
			await page.close();
		}
	});
});

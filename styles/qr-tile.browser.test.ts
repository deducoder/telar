import { afterAll, describe, expect, it } from 'vitest';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

for (const theme of behaviorThemes) {
	describe(`the small QR tile (${theme})`, () => {
		it('measures 160 on the outside with 12 inside, with the corner and the outline of the tile of 200', async () => {
			const page = await openFixture('QrTileFixture', { ...phone, theme });
			try {
				const box = await page.rect('#s1');
				expect([Math.round(box.width), Math.round(box.height)]).toEqual([160, 160]);
				const own = await page.style('#s1', ['paddingTop', 'paddingLeft', 'borderTopLeftRadius', 'boxShadow', 'backgroundColor']);
				const big = await page.style('#big', ['borderTopLeftRadius', 'boxShadow', 'backgroundColor']);
				expect([own.paddingTop, own.paddingLeft]).toEqual(['12px', '12px']);
				expect([own.borderTopLeftRadius, own.boxShadow, own.backgroundColor]).toEqual([big.borderTopLeftRadius, big.boxShadow, big.backgroundColor]);
				// 160 on the outside: the QR gets 136, and two tiles and their 16 fit in the 358 of a phone
				expect(Math.round((await page.rect('#s1 .t-qr')).width)).toBe(136);
			} finally {
				await page.close();
			}
		});

		it('fits two in a row of a 390 phone, 16 apart and inside its width', async () => {
			const page = await openFixture('QrTileFixture', { ...phone, theme });
			try {
				const a = await page.rect('#s1');
				const b = await page.rect('#s2');
				expect(Math.round(a.top)).toBe(Math.round(b.top));
				expect(Math.round(b.left - a.right)).toBe(16);
				expect(a.left).toBeGreaterThanOrEqual(16);
				expect(b.right).toBeLessThanOrEqual(390 - 16);
				expect(await page.evaluate<number>('document.documentElement.scrollWidth')).toBeLessThanOrEqual(390);
			} finally {
				await page.close();
			}
		});

		it('is read by a camera: the QR of a small tile gives back its value', async () => {
			const page = await openFixture('QrTileFixture', { ...phone, theme });
			try {
				for (const id of ['#s1', '#s2']) {
					// What a camera sees: the tile as the screen draws it, at the density of a phone
					const png = PNG.sync.read(await page.raw.locator(id).screenshot());
					const read = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
					expect(read?.data, id).toBe(await page.attribute(id, 'data-value'));
				}
			} finally {
				await page.close();
			}
		});
	});
}

// High contrast forces the backgrounds of the system: in dark the tile turned black under a QR that stays dark, and nobody could see it
describe('the QR tile when the system forces its colors', () => {
	for (const theme of ['light', 'dark'] as const) {
		it(`stays white (${theme})`, async () => {
			const page = await openFixture('QrTileFixture', { ...phone, theme });
			try {
				await page.raw.emulateMedia({ forcedColors: 'active', colorScheme: theme });
				for (const id of ['#big', '#s1']) expect((await page.style(id, ['backgroundColor'])).backgroundColor, id).toBe('rgb(255, 255, 255)');
			} finally {
				await page.close();
			}
		});
	}
});

describe('the QR tile next to something taller', () => {
	it.each(['row', 'grid'])('stays square, 200 and 160: in a %s', async (place) => {
		const page = await openFixture('QrTilePlacesFixture', { width: 600, height: 844 });
		try {
			const sizes = await page.raw.locator(`#${place} .t-qrtile`).evaluateAll((tiles) => tiles.map((tile) => [tile.getBoundingClientRect().width, tile.getBoundingClientRect().height]));
			expect(sizes).toEqual([[200, 200], [160, 160]]);
		} finally {
			await page.close();
		}
	});
});

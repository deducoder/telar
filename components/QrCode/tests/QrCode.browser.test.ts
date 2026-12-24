import { afterAll, describe, expect, it } from 'vitest';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;
const open = (props: Record<string, string>, theme: 'light' | 'dark' = 'light') => openFixture('QrCodeFixture', { ...phone, theme, props });

/** What a camera reads on the screen, with the page around the QR. Dark on light only, as many cameras read. */
async function read(page: FixturePage): Promise<string | undefined> {
	const png = PNG.sync.read(await page.raw.screenshot());
	return jsQR(new Uint8ClampedArray(png.data), png.width, png.height, { inversionAttempts: 'dontInvert' })?.data;
}

describe('QrCode', () => {
	it.each([
		['a link', 'https://ejemplo.com/evento?lugar=12&fecha=2026-12-23'],
		['a text with accents', 'Café de Comitán'],
		['a text with ñ', 'Mañana en la montaña'],
		['an emoji', '🌽 maíz'],
		['another writing', '你好']
	])('is read by a camera as its value: %s', async (_, value) => {
		const page = await open({ value });
		try {
			expect(await read(page)).toBe(value);
		} finally {
			await page.close();
		}
	});

	for (const theme of ['light', 'dark'] as const) {
		it(`is dark on white, also where the system forces its colors (${theme})`, async () => {
			const page = await open({ value: 'https://ejemplo.com' }, theme);
			try {
				const colors = async () => [(await page.style('.t-qrtile', ['backgroundColor'])).backgroundColor, (await page.style('.t-qr path', ['fill'])).fill];
				expect(await colors()).toEqual(['rgb(255, 255, 255)', 'rgb(20, 18, 16)']);
				expect(await read(page)).toBe('https://ejemplo.com');
				await page.raw.emulateMedia({ forcedColors: 'active', colorScheme: theme });
				expect(await colors()).toEqual(['rgb(255, 255, 255)', 'rgb(20, 18, 16)']);
			} finally {
				await page.close();
			}
		});
	}

	it('is an image with its name for a screen reader, and nothing else', async () => {
		const page = await open({ value: 'https://ejemplo.com', label: 'Código QR que abre ejemplo.com' });
		try {
			expect(await page.raw.locator('.telar').first().ariaSnapshot()).toBe('- img "Código QR que abre ejemplo.com"');
		} finally {
			await page.close();
		}
	});
});

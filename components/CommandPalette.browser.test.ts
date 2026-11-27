import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const sizes = [
	{ name: 'a phone', width: 390, height: 844, touch: true, top: 12 },
	{ name: 'a desktop', width: 1440, height: 900, touch: false, top: 96 }
] as const;

async function opened(page: FixturePage) {
	await page.raw.locator('#opener').click();
	const palette = page.raw.locator('[role="dialog"][aria-label="Buscar"]');
	await palette.waitFor();
	// The entrance has ended: what is measured is where the palette rests
	await page.raw.waitForFunction(() => {
		const style = getComputedStyle(document.querySelector('.t-palette')!);
		return style.translate === 'none' && style.opacity === '1' && document.getAnimations().every((one) => one.playState !== 'running');
	}, undefined, { polling: 100 });
	return palette;
}

describe.each(sizes)('CommandPalette on $name', (size) => {
	it('floats at the top over the dimmed page, ready to type', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			const palette = await opened(page);
			const box = await page.rect('.t-palette');
			expect(box.top).toBe(size.top);
			expect(box.width).toBe(Math.min(size.width - 20, 560));
			expect(Math.abs(box.left - (size.width - box.right))).toBeLessThanOrEqual(1);
			expect(box.height).toBeLessThan(size.height / 2);
			expect(await page.rect('.t-veil')).toMatchObject({ top: 0, left: 0, width: size.width, height: size.height });
			expect(await palette.locator('input').evaluate((el) => el === document.activeElement)).toBe(true);
			expect(await palette.locator('input').getAttribute('placeholder')).toBe('Buscar o ejecutar');
		} finally {
			await page.close();
		}
	});

	it('draws the field and the results as two separate pieces, the results under the field', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			await opened(page);
			const field = await page.rect('.t-palette-field');
			const results = await page.rect('.t-palette-results');
			expect(results.top - field.bottom).toBe(10);
			for (const piece of ['.t-palette-field', '.t-palette-results']) {
				const style = await page.style(piece, ['backgroundColor', 'boxShadow', 'borderTopLeftRadius']);
				expect(style.backgroundColor, piece).not.toBe('rgba(0, 0, 0, 0)');
				expect(style.boxShadow, piece).not.toBe('none');
				expect(parseFloat(style.borderTopLeftRadius), piece).toBeGreaterThan(20);
			}
			// What holds them draws nothing of its own
			expect((await page.style('.t-palette', ['backgroundColor'])).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	});

	it('keeps the results above the keyboard, sliding inside their card', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			const palette = await opened(page);
			await palette.locator('input').fill('resultado');
			await page.cutViewport({ height: 420 });
			await page.raw.waitForFunction(() => document.querySelector('.t-palette-results')!.getBoundingClientRect().bottom <= 420, undefined, { timeout: 3000 });
			expect(await page.raw.locator('.t-palette-list').evaluate((el) => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY === 'auto')).toBe(true);
			expect((await page.rect('.t-palette-field')).height).toBe(56);
		} finally {
			await page.close();
		}
	});

	it('closes with its button, with a touch outside, between its pieces too, and with Escape, and gives the focus back', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			const gone = () => page.raw.locator('.t-palette').waitFor({ state: 'detached' });
			const palette = await opened(page);
			await palette.locator('button[aria-label="Cerrar"]').click();
			await gone();
			expect(await page.raw.evaluate(() => document.activeElement?.id)).toBe('opener');
			await opened(page);
			await page.raw.mouse.click(size.width / 2, size.height - 20);
			await gone();
			await opened(page);
			const field = await page.rect('.t-palette-field');
			await page.raw.mouse.click(size.width / 2, field.bottom + 5);
			await gone();
			await opened(page);
			await page.raw.keyboard.press('Escape');
			await gone();
		} finally {
			await page.close();
		}
	});
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of CommandPalette in the manual', () => {
	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		it(`says how to use it and its rules, and has an example that works right there, on ${name}`, async () => {
			const page = await openManual('components/command-palette', { ...size, reducedMotion: true });
			try {
				expect(await page.raw.textContent('h1')).toBe('Command palette');
				const text = (await page.raw.textContent('main'))!;
				for (const said of ['storageKey', 'shortcut', 'onselect', 'Rules']) expect(text, said).toContain(said);
				// It has no board in the canvas, so it names none
				expect(await page.raw.locator('main [data-board]').count()).toBe(0);
				const demo = page.raw.locator('[data-demo="palette"]');
				const address = page.raw.url();
				await demo.getByRole('button', { name: 'Abrir la paleta' }).click();
				const palette = page.raw.locator('.t-palette[aria-label="Ejemplo de paleta"]');
				await palette.waitFor();
				await palette.locator('input').fill('factu');
				expect(await palette.locator('[role="option"] b').first().textContent()).toBe('Facturas');
				await palette.locator('[role="option"]').first().click();
				await palette.waitFor({ state: 'detached' });
				// The example stays in its page, and what was chosen is now a recent
				expect(page.raw.url()).toBe(address);
				await demo.getByRole('button', { name: 'Abrir la paleta' }).click();
				expect(await palette.locator('[role="group"]').first().getAttribute('aria-label')).toBe('Recientes');
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 90000);
	}
});

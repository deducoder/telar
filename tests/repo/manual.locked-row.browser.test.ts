import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

for (const theme of ['light', 'dark']) {
	describe(`the Locked row page of the manual (${theme})`, () => {
		it('shows the locked row in the two states the canvas draws, live', async () => {
			const page = await openManual('components/locked-row', { width: 1440, height: 900, theme });
			try {
				expect(await page.raw.locator('[data-state]').evaluateAll((all) => all.map((one) => one.getAttribute('data-state')))).toEqual(['Locked screen', 'In settings']);
				const screen = page.raw.locator('[data-state="Locked screen"]');
				expect(await screen.locator('a.t-row.t-row--locked > .t-lock').count()).toBe(1);
				expect(await screen.locator('.t-row--locked span').first().textContent()).toContain('Solicitudes con Plus');
				expect(await screen.locator('.t-empty h4').textContent()).toBe('Aún no recibes solicitudes');
				const settings = page.raw.locator('[data-state="In settings"]');
				expect(await settings.locator('.t-section h4').allTextContents()).toEqual(['Plan', 'Datos']);
				expect(await settings.locator('.t-group + a.t-row--locked').count()).toBe(1);
				expect((await page.rect('[data-state="Locked screen"] .t-lock')).width).toBe(40);
			} finally {
				await page.close();
			}
		}, 120000);

		it('keeps the states inside a phone at 390 without going wider than the screen', async () => {
			const page = await openManual('components/locked-row', { width: 390, height: 844, theme, touch: true });
			try {
				expect(await page.raw.locator('[data-state]').count()).toBe(2);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 120000);
	});
}

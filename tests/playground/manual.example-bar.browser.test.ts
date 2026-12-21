import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const DESKTOP = { width: 1440, height: 900 };

describe('the bar of an example of the manual', () => {
	it('no longer opens the example full screen or in the playground, and their addresses still open as before', async () => {
		const page = await openManual('components/selection', DESKTOP);
		try {
			expect(await page.raw.locator('[data-demo]').count()).toBeGreaterThan(0);
			expect(await page.raw.locator('[data-bar] a[aria-label="Abrir a pantalla completa"], [data-bar] a[aria-label="Abrir en el playground"]').count()).toBe(0);
			const base = page.raw.url().split('?')[0];
			await page.raw.goto(`${base}?screen=components/selection/switch`);
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await page.raw.locator('[data-screen] .t-switch').count()).toBeGreaterThan(0);
			await page.raw.goto(`${base}?piece=Button`);
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await page.raw.locator('.t-btn').count()).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

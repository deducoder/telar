import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

const OPEN = 'Abrir a pantalla completa';
const PHONE = { width: 390, height: 844, touch: true };

for (const theme of ['light', 'dark'] as const) {
	describe(`an example of the manual full screen on the phone (${theme})`, () => {
		it('offers it under each example on a phone and not on a desktop', async () => {
			const phone = await openManual('components/selection', { ...PHONE, theme });
			try {
				const demos = await phone.raw.locator('[data-demo]').count();
				expect(demos).toBeGreaterThan(0);
				expect(await phone.raw.getByRole('link', { name: OPEN }).count()).toBe(demos);
				const href = await phone.raw.locator('[data-demo="switch"]').getByRole('link', { name: OPEN }).getAttribute('href');
				expect(href).toContain('screen=components/selection/switch');
			} finally {
				await phone.close();
			}
			const desktop = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				expect(await desktop.raw.getByRole('link', { name: OPEN }).count()).toBe(0);
			} finally {
				await desktop.close();
			}
		}, 90000);

		it('fills the screen with the example, keeps the safe areas of the device and has an address of its own', async () => {
			const page = await openManual('components/selection', { ...PHONE, theme });
			try {
				await page.raw.locator('[data-demo="switch"]').getByRole('link', { name: OPEN }).click();
				await page.raw.waitForSelector('[data-screen]');
				const url = new URL(page.raw.url());
				expect(url.searchParams.get('screen')).toBe('components/selection/switch');
				const screen = page.raw.locator('[data-screen]');
				const box = (await screen.boundingBox())!;
				expect(Math.round(box.width)).toBe(390);
				expect(Math.round(box.height)).toBeGreaterThanOrEqual(844);
				// The example is the one of the page, drawn in the mode of the page
				expect(await screen.locator('.t-switch').count()).toBeGreaterThan(0);
				expect(await page.raw.locator('[data-demo], aside, nav.t-tabs').count()).toBe(0);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
				const mode = await page.raw.evaluate(() => document.querySelector('.telar')!.getAttribute('data-theme'));
				expect(mode).toBe(theme);
				// The safe areas of the device (notch, home indicator) are kept by the screen itself
				const rules = await page.raw.evaluate(() =>
					[...document.styleSheets].flatMap((sheet) => {
						try {
							return [...sheet.cssRules].map((rule) => rule.cssText);
						} catch {
							// A sheet of another origin (the fonts) cannot be read
							return [];
						}
					}).filter((text) => text.startsWith('.screen')).join('\n')
				);
				for (const side of ['top', 'right', 'bottom', 'left']) expect(rules).toContain(`safe-area-inset-${side}`);
				// Reloading its address draws the same screen
				await page.raw.reload();
				await page.raw.waitForSelector('html[data-ready="1"]');
				expect(await page.raw.locator('[data-screen]').count()).toBe(1);
			} finally {
				await page.close();
			}
		}, 90000);

		it('goes back to the page of the component where it was', async () => {
			const page = await openManual('components/selection', { ...PHONE, theme });
			try {
				const demo = page.raw.locator('[data-demo="switch"]');
				await demo.scrollIntoViewIfNeeded();
				expect(await page.raw.evaluate(() => scrollY)).toBeGreaterThan(300);
				await demo.getByRole('link', { name: OPEN }).click();
				await page.raw.waitForSelector('[data-screen]');
				await page.raw.getByRole('link', { name: 'Volver' }).click();
				await page.raw.waitForSelector('[data-demo="switch"]');
				expect(new URL(page.raw.url()).searchParams.get('doc')).toBe('components/selection');
				expect(await page.raw.locator('[data-screen]').count()).toBe(0);
				// The page is where the example is: it shows it, under the bar
				await page.raw.waitForFunction(() => {
					const top = document.querySelector('[data-demo="switch"]')!.getBoundingClientRect().top;
					return top >= 0 && top < innerHeight / 2;
				});
			} finally {
				await page.close();
			}
		}, 90000);

		it('goes to the page of the component when it was opened from its address', async () => {
			const page = await openManual('components/selection', { ...PHONE, theme });
			try {
				const base = page.raw.url().split('?')[0];
				await page.raw.goto(`${base}?screen=components/selection/switch&theme=${theme}`);
				await page.raw.waitForSelector('html[data-ready="1"]');
				const link = page.raw.getByRole('link', { name: 'Volver' });
				expect(await link.getAttribute('href')).toContain('doc=components/selection');
				await link.click();
				await page.raw.waitForSelector('[data-demo="switch"]');
				expect(new URL(page.raw.url()).searchParams.get('doc')).toBe('components/selection');
			} finally {
				await page.close();
			}
		}, 90000);
	});
}

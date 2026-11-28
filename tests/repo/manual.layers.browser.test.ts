import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from './browser/harness';
import type { Page } from 'playwright';

afterAll(closeHarness);

/** Opens the layer of an example with its button, in the middle of the window, and waits for its entrance. */
async function openLayer(page: Page, id: string) {
	const demo = page.locator(`[data-demo="${id}"]`);
	await demo.evaluate((node) => node.scrollIntoView({ block: 'center' }));
	await demo.locator('[data-stage] button').first().click();
	await demo.locator('[aria-modal="true"]').waitFor({ state: 'visible' });
	await page.waitForTimeout(600);
	return demo;
}
const size = (page: Page, selector: string) => page.evaluate((one) => {
	const box = document.querySelector<HTMLElement>(one)!;
	return { width: box.offsetWidth, height: box.offsetHeight };
}, selector);

for (const theme of behaviorThemes) {
	describe(`the examples of the manual under its bars on the phone (${theme})`, () => {
		it('never draw an element of an example over the top bar or over On this page, open or closed', async () => {
			const page = await openManual('components/inputs', { width: 390, height: 844, touch: true, theme });
			try {
				const menu = page.raw.locator('[data-demo="upload-menu"] .t-menu').first();
				await menu.waitFor({ state: 'attached' });
				const bars = await page.raw.evaluate(() => {
					const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
					return { top: rect('.t-topbar'), row: rect('.tocrow') };
				});
				expect(bars.top.height).toBeGreaterThan(0);
				expect(bars.row.height).toBeGreaterThan(0);
				// Each piece of the example goes by under both bars: the point in the middle of a bar is always a part of the bar
				const heights = await page.raw.evaluate(() => document.documentElement.scrollHeight);
				// The row is pinned under the bar while the page goes by: its middle is the bar's height plus half of its own
				const probes = [{ x: 195, y: bars.top.height / 2 }, { x: 195, y: bars.top.height + bars.row.height / 2 }];
				for (let y = 0; y < heights; y += 120) {
					await page.raw.evaluate((to) => window.scrollTo(0, to), y);
					const hits = await page.raw.evaluate(
						(points) => points.map((point) => document.elementFromPoint(point.x, point.y)?.closest('[data-demo]')?.getAttribute('data-demo') ?? null),
						probes.map(({ x, y }) => ({ x, y }))
					);
					expect(hits, `scrolled to ${y}`).toEqual([null, null]);
				}
				expect(probes.length).toBe(2);
			} finally {
				await page.close();
			}
		}, 120000);
	});

	describe(`a layer opened from an example of the manual (${theme})`, () => {
		for (const [width, dialog] of [[390, 342], [1280, 432]]) {
			it(`has a veil as large as the window and a dialog of its own width at ${width}`, async () => {
				const page = await openManual('components/surfaces', { width, height: 750, touch: width === 390, theme });
				try {
					const demo = await openLayer(page.raw, 'dialog');
					expect(await size(page.raw, '[data-demo="dialog"] .t-veil')).toEqual({ width, height: 750 });
					expect((await size(page.raw, '[data-demo="dialog"] .t-dialog')).width).toBe(dialog);
					await page.raw.keyboard.press('Escape');
					await demo.locator('.t-dialog').waitFor({ state: 'detached' });
				} finally {
					await page.close();
				}
			}, 90000);
		}
	});
}

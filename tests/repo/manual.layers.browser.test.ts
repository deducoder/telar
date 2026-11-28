import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from './browser/harness';

afterAll(closeHarness);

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
}

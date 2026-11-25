import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { baseSet, brandMarks } from './playground/manual/icons/icons';

afterAll(closeHarness);

const modes = ['light', 'dark'] as const;
const widths = [390, 1440];

describe('the iconography of the manual, in light and in dark', () => {
	for (const [mode, width] of modes.flatMap((mode) => widths.map((width) => [mode, width] as const))) {
		it(`shows the base set, the sizes, the meanings and the brand marks of the canvas in both themes, opened in ${mode} at ${width}`, async () => {
			const page = await openManual('foundations/iconography', { width, height: 900, theme: mode });
			try {
				expect(await page.raw.textContent('h1')).toBe('Iconography');
				for (const pane of modes) {
					// Every example is drawn in both themes whatever the one the page is open in
					const set = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="base-set"] svg`, (nodes) => nodes.map((node) => node.querySelector('path')!.getAttribute('d')));
					expect(set, pane).toEqual(baseSet.map((icon) => icon.d));
					const sizes = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="sizes"] svg`, (nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
					expect(sizes, pane).toEqual([16, 20, 22, 24]);
					const brand = await page.raw.$$eval(`[data-pane="${pane}"] [data-example="brand"] a.t-iconbtn`, (links) =>
						links.map((link) => {
							const svg = link.querySelector('svg')!;
							return { label: link.getAttribute('aria-label'), viewBox: svg.getAttribute('viewBox'), fill: getComputedStyle(svg).fill, text: getComputedStyle(link).color, box: link.getBoundingClientRect().width };
						})
					);
					expect(brand.map((one) => one.label), pane).toEqual(brandMarks.map((mark) => mark.label));
					for (const one of brand) {
						// One color, the one of the text: never the colors of the brand
						expect(one.viewBox).toBe('0 0 24 24');
						expect(one.fill).toBe(one.text);
						expect(one.box).toBeGreaterThanOrEqual(44);
					}
				}
				const light = await page.raw.$eval('[data-pane="light"] [data-example="base-set"]', (node) => getComputedStyle(node.closest('.pane')!).backgroundColor);
				const dark = await page.raw.$eval('[data-pane="dark"] [data-example="base-set"]', (node) => getComputedStyle(node.closest('.pane')!).backgroundColor);
				expect(light).not.toBe(dark);
				const meanings = await page.raw.$$eval('tr[data-meaning]', (rows) => rows.map((row) => (row as HTMLElement).dataset.meaning));
				expect(meanings).toEqual(['go', 'back', 'expand', 'close', 'status']);
				for (const name of ['chevron_right', 'arrow_back', 'expand_more', 'close', 'check_circle', 'info', 'warning', 'cancel']) expect(await page.raw.textContent('main'), name).toContain(name);
				const rules = await page.raw.$$eval('section[data-section="rules"] li', (items) => items.length);
				expect(rules).toBe(7);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

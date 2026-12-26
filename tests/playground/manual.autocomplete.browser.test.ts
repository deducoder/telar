import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed) > .t-menu')?.parentElement!.getAnimations({ subtree: true }).length === 0);

describe('the page of Autocomplete in the manual', () => {
	it.each([
		['a phone', { width: 390, height: 844, touch: true }],
		['a computer', { width: 1280, height: 800 }]
	])('lets a person find a city and choose it on %s, with the whole list in sight', async (_, size) => {
		const page = await openManual('components/autocomplete', size);
		try {
			const demo = page.raw.locator('[data-demo="autocomplete"]');
			const field = demo.locator('input[role="combobox"]');
			await field.click();
			await page.raw.keyboard.type('san');
			await shown(page);
			// Nothing of the page cuts or covers it
			const seen = await demo.locator('.t-menu').evaluate((node) => {
				const box = node.getBoundingClientRect();
				return [[box.left + 20, box.top + 4], [box.right - 20, box.top + 4], [box.left + 20, box.bottom - 4], [box.right - 20, box.bottom - 4]].map(([x, y]) => node.contains(document.elementFromPoint(x, y)));
			});
			expect(seen).toEqual([true, true, true, true]);
			await demo.getByRole('option', { name: 'San Luis Potosí' }).click();
			await demo.getByText('Lo que recibe el producto: San Luis Potosí').waitFor();
			expect(await field.inputValue()).toBe('San Luis Potosí');
		} finally {
			await page.close();
		}
	}, 60000);

	it('says that there is none, and shows what a server gives after a moment', async () => {
		const page = await openManual('components/autocomplete', { width: 1280, height: 800 });
		try {
			const none = page.raw.locator('[data-demo="no-results"]');
			await none.locator('input[role="combobox"]').click();
			await page.raw.keyboard.type('xyz');
			await none.locator('.t-autocomplete-none').getByText('No hay ciudades con «xyz».').waitFor();
			const server = page.raw.locator('[data-demo="from-the-server"]');
			await server.locator('input[role="combobox"]').click();
			expect(await none.locator('input[role="combobox"]').inputValue()).toBe('Comitán');
			await page.raw.keyboard.type('mer');
			await expect.poll(() => server.getByRole('option').allTextContents()).toEqual(['Mérida']);
		} finally {
			await page.close();
		}
	}, 60000);
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Pagination in the manual', () => {
	it('lets a person go through the pages by number and with previous and next', async () => {
		const page = await openManual('components/pagination', { width: 1280, height: 900 });
		try {
			for (const id of ['try-pagination', 'under-a-list']) {
			const demo = page.raw.locator(`[data-demo="${id}"] [data-stage]`);
			const open = () => demo.locator('a[aria-current="page"]').textContent();
			const address = page.raw.url();
			await demo.locator('nav').waitFor();
			expect(await open()).toBe('4');
			// The numbers are drawn in its box, not only the arrows
			await demo.getByRole('link', { name: 'Página 12', exact: true }).click();
			await expect.poll(open).toBe('12');
			await demo.getByRole('link', { name: 'Anterior', exact: true }).click();
			await expect.poll(open).toBe('11');
			await demo.getByRole('link', { name: 'Siguiente', exact: true }).click();
			await expect.poll(open).toBe('12');
			expect(page.raw.url(), id).toBe(address);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets a person go through the pages on a phone, with the arrows and the count', async () => {
		const page = await openManual('components/pagination', { width: 390, height: 844, touch: true });
		try {
			for (const id of ['try-pagination', 'under-a-list', 'in-a-narrow-place']) {
				const demo = page.raw.locator(`[data-demo="${id}"] [data-stage]`);
				const count = () => demo.locator('[aria-live]').innerText();
				await demo.getByRole('link', { name: 'Siguiente', exact: true }).click();
				await expect.poll(count, id).toBe('Página 5 de 12');
				await demo.getByRole('link', { name: 'Anterior', exact: true }).click();
				await expect.poll(count, id).toBe('Página 4 de 12');
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

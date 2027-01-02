import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const sheet = (page: FixturePage, name: string) => page.raw.getByRole('dialog', { name, exact: true });
const gone = (page: FixturePage) => expect.poll(() => page.raw.getByRole('dialog').count()).toBe(0);
const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label'));

describe('what a Table opens in a sheet, on a phone', () => {
	it('sorts from one: each touch applies and closes it, and the same column turns around', () =>
		using({ ...PHONE, reducedMotion: true, props: { menus: 'sheet' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Ordenar' }).click();
			const box = sheet(page, 'Ordenar');
			expect(await box.locator('.t-row').allInnerTexts()).toEqual(['Producto', 'Categoría', 'Existencias', 'Precio']);
			await box.getByRole('button', { name: 'Precio' }).click();
			await gone(page);
			expect(await page.attribute('.telar', 'data-sort')).toBe('price');
			expect(await focused(page)).toBe('Ordenar');
			await page.raw.getByRole('button', { name: 'Ordenar' }).click();
			expect(await box.locator('[aria-pressed=true]').innerText()).toBe('Precio');
			await box.getByRole('button', { name: 'Precio' }).click();
			await gone(page);
			expect(await page.attribute('.telar', 'data-sort')).toBe('price down');
		}));

	it('has what can be done with a row in one that is called as the row', () =>
		using({ ...PHONE, reducedMotion: true, props: { menus: 'sheet', does: '3' } }, async (page) => {
			const opener = page.raw.getByRole('button', { name: 'Acciones de Rebozo de algodón' });
			await opener.click();
			const box = sheet(page, 'Rebozo de algodón');
			expect(await box.getByRole('button', { name: /^(Editar|Pausar|Quitar)$/ }).allInnerTexts()).toEqual(['Editar', 'Pausar', 'Quitar']);
			expect(await box.getByRole('button', { name: 'Pausar' }).isDisabled()).toBe(true);
			await box.getByRole('button', { name: 'Editar' }).click();
			await gone(page);
			expect(await page.attribute('.telar', 'data-said')).toBe('Editar Rebozo de algodón');
			expect(await focused(page)).toBe('Acciones de Rebozo de algodón');
		}));

	it('is a menu in a narrow table of a computer, which has room for it', () =>
		using({ props: { menus: 'sheet', box: '400', does: '2', filters: '1' } }, async (page) => {
			for (const name of ['Ordenar', 'Filtrar', 'Acciones de Taza de barro']) {
				await page.raw.getByRole('button', { name, exact: true }).click();
				expect(await page.raw.getByRole('menu', { name, exact: true }).isVisible()).toBe(true);
				await page.raw.keyboard.press('Escape');
			}
			expect(await page.raw.getByRole('dialog').count()).toBe(0);
		}));
});

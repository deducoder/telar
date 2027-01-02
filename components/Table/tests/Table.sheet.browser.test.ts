import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, cells, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const names = async (page: FixturePage) => (await cells(page)).map(([name]) => name.split('\n')[0]);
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

	it('has the row as it is now, and goes with it', () =>
		using({ ...PHONE, reducedMotion: true, props: { menus: 'sheet', does: '3' } }, async (page) => {
			const box = sheet(page, 'Taza de barro');
			await page.raw.getByRole('button', { name: 'Acciones de Taza de barro' }).click();
			expect(await box.getByRole('button', { name: 'Pausar' }).isDisabled()).toBe(false);
			await page.raw.evaluate(() => (window as any).pause('p1'));
			await expect.poll(() => box.getByRole('button', { name: 'Pausar' }).isDisabled()).toBe(true);
			await page.raw.evaluate(() => (window as any).only('p2 p3'));
			await gone(page);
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

describe('the filters of a Table in a sheet', () => {
	const opener = (page: FixturePage) => page.raw.getByRole('button', { name: /^Filtrar/ });
	const see = (page: FixturePage) => sheet(page, 'Filtrar').locator('.t-btn--primary');

	it('are all in one, and its button says how many rows are left before it applies them', () =>
		using({ ...PHONE, reducedMotion: true, props: { menus: 'sheet', filters: '2' } }, async (page) => {
			await opener(page).click();
			expect(await see(page).innerText()).toBe('Ver 5 filas');
			const box = sheet(page, 'Filtrar');
			const [kind, stock] = await boxes(page, '[role=dialog] .body > *');
			expect(stock.top - kind.bottom).toBeGreaterThanOrEqual(16);
			await box.getByRole('radio', { name: 'Casa' }).check();
			expect(await see(page).innerText()).toBe('Ver 2 filas');
			await box.getByRole('radio', { name: 'Agotado' }).check();
			expect(await see(page).innerText()).toBe('Ver 1 fila');
			expect(await page.attribute('.telar', 'data-asked')).toBe('{}');
			await see(page).click();
			await gone(page);
			expect(await names(page)).toEqual(['Lámpara de palma']);
			expect(JSON.parse((await page.attribute('.telar', 'data-asked'))!)).toEqual({ kind: 'Casa', stock: 'none' });
			expect(await focused(page)).toBe('Filtrar, con filtros puestos');
		}));

	it('cannot be applied when they leave no row, and the button says it', () =>
		using({ ...PHONE, reducedMotion: true, props: { menus: 'sheet', filters: '2', with: 'stock=none' } }, async (page) => {
			await opener(page).click();
			const box = sheet(page, 'Filtrar');
			expect(await box.getByRole('radio', { name: 'Agotado' }).isChecked()).toBe(true);
			await box.getByRole('radio', { name: 'Ropa' }).check();
			expect(await see(page).innerText()).toBe('Nada con estos filtros');
			expect(await see(page).isDisabled()).toBe(true);
			await box.getByRole('radio', { name: 'Con o sin existencias' }).check();
			expect(await see(page).innerText()).toBe('Ver 1 fila');
			expect(await see(page).isDisabled()).toBe(false);
		}));

	it('can be taken off while the product has no row, as in a search that finds nothing', () =>
		using({ ...PHONE, reducedMotion: true, props: { menus: 'sheet', filters: '1', with: 'kind=Casa' } }, async (page) => {
			await page.raw.evaluate(() => (window as any).only(''));
			await opener(page).click();
			await sheet(page, 'Filtrar').getByRole('radio', { name: 'Todas las categorías' }).check();
			expect(await see(page).innerText()).toBe('Ver 0 filas');
			await see(page).click();
			await gone(page);
			expect(await page.attribute('.telar', 'data-asked')).toBe('{"kind":null}');
		}));

	it('stay as they were when it is closed without applying them, and it opens again with those', () =>
		using({ ...PHONE, reducedMotion: true, props: { menus: 'sheet', filters: '1', with: 'kind=Casa' } }, async (page) => {
			await opener(page).click();
			const box = sheet(page, 'Filtrar');
			await box.getByRole('radio', { name: 'Ropa' }).check();
			await box.getByRole('button', { name: 'Cerrar' }).click();
			await gone(page);
			expect(await page.attribute('.telar', 'data-asked')).toBe('{"kind":"Casa"}');
			await opener(page).click();
			expect(await box.getByRole('radio', { name: 'Casa' }).isChecked()).toBe(true);
		}));

	it('are a list that unfolds when one has more than six options', () =>
		using({ ...PHONE, reducedMotion: true, props: { menus: 'sheet', filters: '1', many: '1' } }, async (page) => {
			await opener(page).click();
			const box = sheet(page, 'Filtrar');
			expect(await box.getByRole('radio').count()).toBe(0);
			await box.getByRole('combobox', { name: 'Categoría' }).click();
			await page.raw.getByRole('option', { name: 'Ropa' }).click();
			expect(await see(page).innerText()).toBe('Ver 1 fila');
			await see(page).click();
			expect(await names(page)).toEqual(['Rebozo de algodón']);
		}));
});

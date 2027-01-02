import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, cells, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const names = async (page: FixturePage) => (await page.raw.locator('.t-table tbody .t-table-name').evaluateAll((all) => all.map((one) => one.firstChild!.textContent))) as string[];
const count = (page: FixturePage) => page.raw.locator('.t-table-count').innerText();
/** What a screen reader is told when it changes. */
const heard = (page: FixturePage) => page.raw.locator('.t-table [role=status]').evaluateAll((all) => all.map((one) => one.textContent).filter(Boolean));

describe('a Table with its filters', () => {
	it('shows only the rows they leave, and says how many of how many', () =>
		using({ props: { filters: '2', with: 'kind=Casa' } }, async (page) => {
			expect(await names(page)).toEqual(['Lámpara de palma', 'Mantel bordado']);
			expect(await count(page)).toBe('2 de 5');
			expect(await heard(page)).toEqual(['2 de 5']);
		}));

	it('is filtered by what is no value of a row, and by several things at once', () =>
		using({ props: { filters: '2', with: 'kind=Casa stock=none' } }, async (page) => {
			expect(await names(page)).toEqual(['Lámpara de palma']);
			expect(await count(page)).toBe('1 de 5');
		}));

	it('says how many there are as always while none is on', () =>
		using({ props: { filters: '2' } }, async (page) => {
			expect(await names(page)).toHaveLength(5);
			expect(await count(page)).toBe('5 en total');
			expect(await heard(page)).toEqual([]);
		}));

	it('is filtered from the Toolbar on a computer, with the same filters and no symbol in its title', () =>
		using({ props: { filters: '1', toolbar: '1' } }, async (page) => {
			await page.raw.getByRole('combobox', { name: 'Categoría' }).selectOption('Cocina');
			await expect.poll(() => names(page)).toEqual(['Taza de barro']);
			expect(await count(page)).toBe('1 de 5');
			expect(await page.raw.locator('.t-table').getByRole('button', { name: /^Filtrar/ }).count()).toBe(0);
			await page.raw.getByRole('button', { name: 'Quitar filtros' }).click();
			await expect.poll(() => count(page)).toBe('5 en total');
		}));

	it.each([['a computer', {}], ['a phone', PHONE]] as const)('says it in a group too, and sums only what is seen, on %s', (_, size) =>
		using({ ...size, props: { kind: 'group', filters: '2', with: 'state=Cobrada' } }, async (page) => {
			expect(await names(page)).toEqual(['Venta 1042', 'Venta 1043']);
			expect(await count(page)).toBe('2 de 3');
			expect(await page.raw.locator('tfoot .t-table-key').innerText()).toBe('$420');
		}));

	it('chooses all of the rows that are left, and keeps the chosen ones it leaves out', () =>
		using({ props: { filters: '1', with: 'kind=Casa', choose: 'p1' } }, async (page) => {
			await page.raw.locator('thead .t-check').click();
			expect(await page.attribute('.telar', 'data-chosen')).toBe('p1 p4 p5');
			expect(await page.raw.locator('.t-table-many').innerText()).toBe('3 de 3 elegidos');
			expect(await cells(page)).toHaveLength(2);
		}));
});

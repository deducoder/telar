import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, cells, using } from '../../../tests/browser/table';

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

	it('says how many are left only once there are rows to filter', () =>
		using({ props: { filters: '1', with: 'kind=Casa', loading: '1' } }, async (page) => {
			expect(await count(page)).toBe('5 en total');
			expect(await heard(page)).toEqual([]);
			await page.raw.locator('#arrive').click();
			await expect.poll(() => heard(page)).toEqual(['2 de 5']);
			await page.raw.evaluate(() => (window as any).only(''));
			await expect.poll(() => count(page)).toBe('5 en total');
		}));

	it('still says that they leave none while its data is asked for again', () =>
		using({ props: { filters: '1', with: 'kind=Nada' } }, async (page) => {
			const off = page.raw.locator('.t-table-empty').getByRole('button', { name: 'Quitar filtros' });
			await off.focus();
			await page.raw.evaluate(() => (window as any).renew(true));
			await expect.poll(() => page.raw.locator('.t-table table').getAttribute('aria-busy')).toBe('true');
			expect(await page.raw.locator('.t-table .t-skel').count()).toBe(0);
			expect(await off.evaluate((one) => one === document.activeElement)).toBe(true);
		}));

	it('does not move its rows when one is put on, with no title either', () =>
		using({ props: { filters: '1', toolbar: '1', title: '', uncounted: '1' } }, async (page) => {
			const top = () => page.raw.locator('.t-table tbody tr').first().evaluate((one) => one.getBoundingClientRect().top);
			const before = await top();
			expect(await page.raw.locator('.t-table [role=status]').last().evaluate((one) => one.checkVisibility())).toBe(true);
			await page.raw.getByRole('combobox', { name: 'Categoría' }).selectOption('Casa');
			await expect.poll(() => names(page)).toHaveLength(2);
			expect(await top()).toBe(before);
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

describe('a Table filtered from its title, on a phone', () => {
	const opener = (page: FixturePage) => page.raw.getByRole('button', { name: /^Filtrar/ });
	const option = (page: FixturePage, name: string) => page.raw.getByRole('menuitemradio', { name, exact: true });
	/** The color of its symbol, and the one of the accent. */
	const colors = async (page: FixturePage) =>
		page.raw.evaluate(() => {
			const probe = document.querySelector('.t-table')!.appendChild(document.createElement('i'));
			probe.style.color = 'var(--accent)';
			const accent = getComputedStyle(probe).color;
			probe.remove();
			return [getComputedStyle(document.querySelector('.t-table-acts .t-iconbtn')!).color === accent, getComputedStyle(document.querySelectorAll('.t-table-acts .t-iconbtn')[1]).color === accent];
		});

	it('has one more symbol in the line of the title, touched in 44', () =>
		using({ ...PHONE, props: { filters: '1', choose: '' } }, async (page) => {
			expect(await page.raw.locator('.t-table-acts').getByRole('button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')))).toEqual(['Filtrar', 'Ordenar', 'Elegir varias']);
			const acts = await boxes(page, '.t-table-acts .t-iconbtn');
			expect(acts.map(({ width, height }) => [width, height])).toEqual([[44, 44], [44, 44], [44, 44]]);
			expect(acts[2].right).toBe((await boxes(page, 'tbody tr'))[0].right);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
		}));

	it('opens a menu with its options, and its symbol is in the color of accent while one is on', () =>
		using({ ...PHONE, reducedMotion: true, props: { filters: '1' } }, async (page) => {
			expect(await colors(page)).toEqual([false, false]);
			await opener(page).click();
			expect(await page.raw.getByRole('menuitemradio').allInnerTexts()).toEqual(['Todas las categorías', 'Cocina', 'Ropa', 'Papelería', 'Casa']);
			expect(await page.raw.locator('[role=menuitemradio][aria-checked=true]').innerText()).toBe('Todas las categorías');
			await option(page, 'Casa').click();
			expect(await names(page)).toEqual(['Lámpara de palma', 'Mantel bordado']);
			expect(await count(page)).toBe('2 de 5');
			expect(await page.attribute('.telar', 'data-asked')).toBe('{"kind":"Casa"}');
			await page.settled();
			expect(await colors(page)).toEqual([true, false]);
			expect(await opener(page).getAttribute('aria-label')).toBe('Filtrar, con filtros puestos');
			await opener(page).click();
			await option(page, 'Todas las categorías').click();
			expect(await count(page)).toBe('5 en total');
			await page.settled();
			expect(await colors(page)).toEqual([false, false]);
		}));

	it('keeps each filter apart in the same menu, with a line between them', () =>
		using({ ...PHONE, props: { filters: '2', with: 'kind=Casa' } }, async (page) => {
			await opener(page).click();
			expect(await page.raw.locator('.t-table-acts .t-menu').first().getByRole('separator').count()).toBe(1);
			await option(page, 'Agotado').click();
			expect(await names(page)).toEqual(['Lámpara de palma']);
			await opener(page).click();
			expect(await page.raw.locator('[role=menuitemradio][aria-checked=true]').allInnerTexts()).toEqual(['Casa', 'Agotado']);
		}));

	it('says why an option cannot be chosen, also to a screen reader', () =>
		using({ ...PHONE, props: { filters: '2', off: '1' } }, async (page) => {
			await opener(page).click();
			const one = page.raw.getByRole('menuitemradio', { name: /^Ropa/ });
			expect(await one.evaluate((item) => item.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent))).toEqual(['Sin productos']);
		}));
});

describe('a Table whose filters leave no row', () => {
	it.each([['a computer', {}], ['a phone', PHONE]] as const)('says it and takes them off, with the focus still in the table, on %s', (_, size) =>
		using({ ...size, props: { filters: '2', with: 'kind=Cocina stock=none', choose: '', why: '1' } }, async (page) => {
			const box = page.raw.locator('.t-table-empty');
			expect(await box.getByRole('heading').innerText()).toBe('Nada con estos filtros');
			expect(await count(page)).toBe('0 de 5');
			expect(await heard(page)).toContain('0 de 5');
			await box.getByRole('button', { name: 'Quitar filtros' }).click();
			expect(await names(page)).toHaveLength(5);
			expect(await page.attribute('.telar', 'data-asked')).toBe('{"kind":null,"stock":null}');
			await expect.poll(() => page.raw.evaluate(() => document.activeElement?.closest('.t-table') !== null)).toBe(true);
		}));

	it('can still be filtered by something else from its title, on a phone', () =>
		using({ ...PHONE, props: { filters: '1', with: 'kind=Nada' } }, async (page) => {
			await page.raw.getByRole('button', { name: /^Filtrar/ }).click();
			await page.raw.getByRole('menuitemradio', { name: 'Ropa' }).click();
			expect(await names(page)).toEqual(['Rebozo de algodón']);
		}));

	it('says what the product says when there was nothing to filter', () =>
		using({ props: { filters: '1', with: 'kind=Casa', lines: '0', why: '1' } }, async (page) => {
			expect(await page.raw.locator('.t-table-empty').getByRole('heading').innerText()).toBe('Aún no hay productos');
		}));
});

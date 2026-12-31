import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const row = (at: number) => `.t-table tbody tr:nth-child(${at})`;
/** What of a row is drawn, from its first line to the last, with the text that is only heard left out. */
const drawn = (page: FixturePage, at: number) =>
	page.raw.evaluate((row) => [...document.querySelectorAll<HTMLElement>(`${row} :is(td,small)`)].filter((one) => one.offsetWidth > 1).map((one) => one.innerText.trim().split('\n')[0]), row(at));

describe('a Table on a phone', () => {
	it.each([390, 320])('arranges each row in two lines at %i, and nothing moves sideways', (width) =>
		using({ ...PHONE, width, props: { opens: '1', status: '1' } }, async (page) => {
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			expect(await drawn(page, 1)).toEqual(['Taza de barro', 'Cocina · 24 piezas', '$180', '']);
			const [whole] = await boxes(page, row(1));
			const [link] = await boxes(page, `${row(1)} a`);
			const [under] = await boxes(page, `${row(1)} small`);
			const [value] = await boxes(page, `${row(1)} .t-table-num`);
			const [badge] = await boxes(page, `${row(1)} .t-badge`);
			const [arrow] = await boxes(page, `${row(1)} a>.t-ico`);
			expect(whole.height).toBeGreaterThanOrEqual(72);
			expect(link.left).toBe(whole.left + 16);
			expect(under.top).toBeGreaterThanOrEqual(link.bottom - 1);
			for (const [one, next] of [[link, value], [value, badge], [badge, arrow]]) expect(next.left).toBeGreaterThan(one.right);
			expect(arrow.right).toBe(whole.right - 16);
			// The numbers of every row end together, also in the one that opens nothing
			expect(new Set((await boxes(page, 'tbody .t-table-num')).map((one) => one.right)).size).toBe(1);
		})
	);

	it('says the name of the state in its second line when the row opens nothing', () =>
		using({ ...PHONE, props: { status: '1' } }, async (page) => {
			expect(await drawn(page, 2)).toEqual(['Rebozo de algodón', 'Ropa · 3 piezas · Quedan pocas', '$950']);
		}));

	it('keeps the total of a group in the last row, under its numbers', () =>
		using({ ...PHONE, props: { kind: 'group', opens: '1', status: '1' } }, async (page) => {
			const rows = await boxes(page, '.t-table :is(tbody,tfoot) tr');
			expect(rows.map((one) => one.height)).toEqual([72, 72, 72, 56]);
			for (const [at, one] of rows.entries()) if (at) expect(one.top).toBe(rows[at - 1].bottom);
			const [total] = await boxes(page, 'tfoot .t-table-num');
			expect(total.right).toBe((await boxes(page, 'tbody .t-table-num'))[0].right);
			expect((await page.style('tfoot tr', ['background-size']))['background-size']).toBe('calc(100% - 16px) 1px');
			expect((await page.style(row(1), ['background-image']))['background-image']).toBe('none');
		}));

	it('is still heard whole, with the name of each column, its order and every cell', () =>
		using({ ...PHONE, props: { status: '1', by: 'price' } }, async (page) => {
			const table = page.raw.getByRole('table', { name: 'Productos' });
			for (const name of ['Producto', 'Categoría', 'Existencias', 'Precio', 'Estado']) expect(await table.getByRole('columnheader', { name, exact: true }).count(), name).toBe(1);
			expect(await page.raw.locator('th[aria-sort="ascending"]').innerText()).toContain('Precio');
			const first = table.getByRole('row').nth(1);
			for (const name of ['Libreta cosida', 'Papelería', '41 piezas', '$120', 'Disponible']) expect(await first.getByRole('cell', { name, exact: true }).count(), name).toBe(1);
			// A header out of view takes no focus
			expect(await page.raw.locator('th button').first().isVisible()).toBe(false);
		}));

	it('takes its form from its own width, not from the window', () =>
		using({ width: 1024, props: { box: '380' } }, async (page) => {
			expect(await drawn(page, 1)).toEqual(['Taza de barro', 'Cocina · 24 piezas', '$180']);
		}));
});

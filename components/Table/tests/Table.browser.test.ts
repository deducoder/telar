import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness } from '../../../tests/browser/harness';
import { boxes, cells, using } from '../../../tests/browser/table';

afterAll(closeHarness);

describe('the two forms of a Table', () => {
	it('is separate rows, each one on its surface, with how many there are', () =>
		using({}, async (page) => {
			const rows = await boxes(page, '.t-table tbody tr');
			expect(rows).toHaveLength(5);
			for (const row of rows) expect(row.height).toBe(64);
			for (const [at, row] of rows.entries()) if (at) expect(row.top - rows[at - 1].bottom).toBe(8);
			expect(await page.style('.t-table tbody tr', ['background-image'])).toEqual({ 'background-image': 'none' });
			expect(await page.raw.locator('.t-table-count').innerText()).toBe('5 en total');
			expect(await page.raw.locator('tfoot').count()).toBe(0);
		}));

	it('is a group on one surface, in rows of 48 with a thin line between them, and its total is the last row', () =>
		using({ props: { kind: 'group' } }, async (page) => {
			const rows = await boxes(page, '.t-table :is(tbody,tfoot) tr');
			expect(rows).toHaveLength(4);
			for (const row of rows) expect(row.height).toBe(48);
			for (const [at, row] of rows.entries()) if (at) expect(row.top).toBe(rows[at - 1].bottom);
			// The line of `List`: 1 px, 8 px in from each side of the row, and the same over the total
			for (const row of ['tbody tr:nth-child(2)', 'tfoot tr']) {
				const line = await page.style(`.t-table ${row}`, ['background-position', 'background-size']);
				expect(line, row).toEqual({ 'background-position': '8px 0px', 'background-size': 'calc(100% - 16px) 1px' });
			}
			expect(await page.raw.locator('tfoot').innerText()).toMatch(/Cobrado\s+\$420/);
			const [value] = await boxes(page, 'tfoot td.t-table-num');
			const [amount] = await boxes(page, 'tbody td.t-table-num');
			expect(value.right).toBe(amount.right);
		}));

	it('starts with the name, and its numbers end at the right under their header', () =>
		using({ props: { status: '1' } }, async (page) => {
			expect((await cells(page))[0]).toEqual(['Taza de barro', 'Cocina', '24 piezas', '$180', 'Disponible']);
			const name = await boxes(page, '.t-table td:first-child');
			const head = (await boxes(page, 'th:first-child'))[0];
			for (const one of name) expect(one.left).toBe(head.left);
			const ends = await page.raw.evaluate(() =>
				[...document.querySelectorAll('.t-table-num')].map((cell) => {
					const range = document.createRange();
					range.selectNodeContents(cell);
					return Math.round(range.getBoundingClientRect().right);
				})
			);
			expect(new Set(ends).size).toBe(1);
			expect(ends).toHaveLength(6);
			// The state is in the line of the others
			const [[text], [state]] = [await boxes(page, 'tbody .t-table-num'), await boxes(page, 'tbody .t-badge')];
			expect((state.top + state.bottom) / 2).toBeCloseTo((text.top + text.bottom) / 2, 0);
		}));

	it('is heard as a table with its name, its headers and its cells', () =>
		using({ props: { kind: 'group', title: '' } }, async (page) => {
			const table = page.raw.getByRole('table', { name: 'Transacciones de hoy' });
			expect(await table.getByRole('columnheader').allInnerTexts()).toEqual(['Transacción', 'Hora', 'Pago', 'Monto']);
			expect(await table.getByRole('row').count()).toBe(5);
			expect(await table.getByRole('row').nth(1).getByRole('cell').allInnerTexts()).toEqual(['Venta 1042', '9:12', 'Efectivo', '$180']);
		}));
});

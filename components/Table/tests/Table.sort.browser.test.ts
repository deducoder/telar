import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { boxes, cells, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const column = async (page: FixturePage, at: number) => (await cells(page)).map((row) => row[at]);
const sorted = (page: FixturePage) => page.raw.evaluate(() => [...document.querySelectorAll('th')].map((one) => one.getAttribute('aria-sort')));
const turn = (page: FixturePage, name: string) => page.raw.getByRole('columnheader', { name }).getByRole('button').click();

describe('a Table sorted from its headers', () => {
	it('stays in the order of the product until a header is touched, sorts by it, and goes the other way with another touch', () =>
		using({}, async (page) => {
			expect(await column(page, 3)).toEqual(['$180', '$950', '$120', '$1,450', '$780']);
			expect(await sorted(page)).toEqual([null, null, null, null]);
			await turn(page, 'Precio');
			// By what they are worth, not by how they are written
			expect(await column(page, 3)).toEqual(['$120', '$180', '$780', '$950', '$1,450']);
			expect(await sorted(page)).toEqual([null, null, null, 'ascending']);
			expect(await page.attribute('.telar', 'data-sort')).toBe('price');
			await turn(page, 'Precio');
			expect(await column(page, 3)).toEqual(['$1,450', '$950', '$780', '$180', '$120']);
			expect(await sorted(page)).toEqual([null, null, null, 'descending']);
			expect(await page.attribute('.telar', 'data-sort')).toBe('price down');
			// Another column starts from its first one
			await turn(page, 'Producto');
			expect(await column(page, 0)).toEqual(['Lámpara de palma', 'Libreta cosida', 'Mantel bordado', 'Rebozo de algodón', 'Taza de barro']);
			expect(await sorted(page)).toEqual(['ascending', null, null, null]);
		}));

	it('sorts the hours by their time and the states by their name, and the total stays last', () =>
		using({ props: { kind: 'group', status: '1' } }, async (page) => {
			await turn(page, 'Hora');
			await turn(page, 'Hora');
			expect(await column(page, 1)).toEqual(['13:05', '10:40', '9:12']);
			await turn(page, 'Estado');
			await turn(page, 'Estado');
			expect((await column(page, 4))[0]).toBe('Rechazada');
			const [total] = await boxes(page, 'tfoot tr');
			for (const row of await boxes(page, 'tbody tr')) expect(row.bottom).toBeLessThanOrEqual(total.top);
		}));

	it('starts as the product says, and leaves a row with no value at the end both ways', () =>
		using({ props: { by: 'price', down: '1', gap: '1' } }, async (page) => {
			expect(await column(page, 3)).toEqual(['$1,450', '$780', '$180', '$120', 'Sin precio']);
			await turn(page, 'Precio');
			expect(await column(page, 3)).toEqual(['$120', '$180', '$780', '$1,450', 'Sin precio']);
		}));

	it('says which way with an arrow that takes no room from the names, and turns', () =>
		using({ reducedMotion: true }, async (page) => {
			const arrow = 'th:last-child .t-ico';
			const at = await boxes(page, 'th .t-table-sort');
			expect(await page.style(arrow, ['opacity'])).toEqual({ opacity: '0' });
			await turn(page, 'Precio');
			await page.raw.mouse.move(0, 0);
			expect(await page.style(arrow, ['opacity', 'rotate'])).toEqual({ opacity: '1', rotate: 'none' });
			await turn(page, 'Precio');
			expect(await page.style(arrow, ['opacity', 'rotate'])).toEqual({ opacity: '1', rotate: '180deg' });
			expect(await boxes(page, 'th .t-table-sort')).toEqual(at);
			// The name ends where its numbers do
			const name = await page.raw.evaluate(() => {
				const range = document.createRange();
				range.selectNodeContents(document.querySelector('th:last-child .t-table-sort')!.firstChild!);
				return range.getBoundingClientRect().right;
			});
			expect(name).toBeCloseTo((await boxes(page, 'tbody .t-table-num'))[0].right, 0);
		}));

	it('is sorted with the keyboard, which stays on its header', () =>
		using({}, async (page) => {
			await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
			await page.raw.keyboard.press('Enter');
			await page.raw.keyboard.press('Enter');
			expect(await sorted(page)).toEqual(['descending', null, null, null]);
			expect(await page.raw.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Producto');
			for (const { height } of await boxes(page, '.t-table-sort')) expect(height).toBe(44);
		}));
});

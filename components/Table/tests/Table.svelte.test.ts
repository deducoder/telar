// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Fixture from '../../../tests/browser/fixtures/TableFixture.svelte';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, string> = {}) {
	mounted = mount(Fixture, { target: document.body, props: props as never });
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const text = (one: Element) => one.textContent!.trim();
const click = (one: HTMLElement) => {
	one.click();
	flushSync();
};
const arrive = () => click(document.querySelector<HTMLElement>('#arrive')!);
/** The texts of each row of the body, by its cells, without the line that only a phone shows under the name. */
const cells = () =>
	all('.t-table tbody tr').map((row) =>
		[...row.querySelectorAll('td')].map((cell) => {
			const read = cell.cloneNode(true) as HTMLElement;
			for (const under of read.querySelectorAll('small[aria-hidden="true"]')) under.remove();
			return text(read);
		})
	);
const column = (at: number) => cells().map((row) => row[at]);
/** What the product holds: how it is sorted, what is chosen and the last thing it was told. */
const product = (name: 'sort' | 'chosen' | 'said') => document.querySelector('.telar')!.getAttribute(`data-${name}`);

describe('the rows of a Table that are chosen', () => {
	const ofAll = () => document.querySelector<HTMLInputElement>('thead .t-check')!;
	const one = (name: string) => document.querySelector<HTMLInputElement>(`.t-table input[aria-label="Elegir ${name}"]`)!;
	const heard = () => text(document.querySelector('.t-table [role=status]')!);

	it('have no checkbox until the product asks for what is chosen', () => {
		show();
		expect(all('.t-table input').length).toBe(0);
	});

	it('are counted also when a search leaves them out of view, since an action takes them too', () => {
		show({ choose: 'p1 p2', acts: '1' });
		const only = (ids?: string) => {
			(window as unknown as { only: (ids?: string) => void }).only(ids);
			flushSync();
		};
		only('p3 p4 p5');
		expect(heard()).toBe('2 de 5 elegidos');
		expect(ofAll().indeterminate).toBe(true);
		click(one('Libreta cosida'));
		expect(heard()).toBe('3 de 5 elegidos');
		click(all('.t-table-do button').find((button) => text(button) === 'Exportar')!);
		expect(product('said')).toBe('Exportar p1 p2 p3');
		// «Elegir todo» is of the ones in view
		click(ofAll());
		expect(ofAll().checked).toBe(true);
		click(ofAll());
		expect(ofAll().checked).toBe(false);
		expect(product('chosen')).toBe('p1 p2');
		only();
		expect(heard()).toBe('2 de 5 elegidos');
	});
});

describe('a Table with no rows', () => {
	it('says nothing while the data is on its way', () => {
		show({ lines: '0', why: '1', status: '1', opens: '1', choose: '', loading: '1' });
		expect(all('.t-table-empty').length).toBe(0);
		arrive();
		expect(all('.t-table-empty').length).toBe(1);
	});
});

describe('a Table whose data has not arrived', () => {
	it('has its header and four rows that say nothing', () => {
		show({ loading: '1', status: '1', opens: '1' });
		expect(all('thead th').map(text)).toEqual(expect.arrayContaining([expect.stringContaining('Producto'), expect.stringContaining('Precio')]));
		expect(all('tbody tr').length).toBe(4);
		expect(cells()).toEqual(Array(4).fill(Array(5).fill('')));
		// Each cell has its form, of the width of what goes in it
		expect([...all('tbody tr')[0].querySelectorAll('td')].filter((cell) => cell.querySelector('.t-skel')).length).toBe(5);
		// A screen reader waits, and does not count rows that are not there
		const table = document.querySelector('table')!;
		expect(text(document.getElementById(table.getAttribute('aria-labelledby')!)!)).toBe('Productos');
		const rows = () => [...table.querySelectorAll('[role=row]')].filter((row) => !row.closest('[aria-hidden="true"]')).length;
		expect(table.getAttribute('aria-busy')).toBe('true');
		expect(rows()).toBe(1);
		arrive();
		expect(table.getAttribute('aria-busy')).toBeNull();
		expect(rows()).toBe(6);
		expect(all('.t-skel').length).toBe(0);
	});

	it('does not say the sum of what is not there yet', () => {
		show({ loading: '1', kind: 'group' });
		expect(all('tfoot').length).toBe(0);
		arrive();
		expect(document.querySelector('tfoot')!.textContent).toContain('$420');
	});

	it('keeps its rows when they are asked for once more', () => {
		show({ again: '1' });
		expect(all('tbody tr').length).toBe(5);
		expect(all('.t-skel').length).toBe(0);
		expect(document.querySelector('table')!.getAttribute('aria-busy')).toBe('true');
	});
});

describe('a Table sorted from its headers', () => {
	const sorted = () => all('th').map((one) => one.getAttribute('aria-sort'));
	const turn = (name: string) => click(all('th').find((one) => text(one.querySelector('.t-table-said')!) === name)!.querySelector('button')!);

	it('stays in the order of the product until a header is touched, sorts by it, and goes the other way with another touch', () => {
		show();
		expect(column(3)).toEqual(['$180', '$950', '$120', '$1,450', '$780']);
		expect(sorted()).toEqual([null, null, null, null]);
		turn('Precio');
		// By what they are worth, not by how they are written
		expect(column(3)).toEqual(['$120', '$180', '$780', '$950', '$1,450']);
		expect(sorted()).toEqual([null, null, null, 'ascending']);
		expect(product('sort')).toBe('price');
		turn('Precio');
		expect(column(3)).toEqual(['$1,450', '$950', '$780', '$180', '$120']);
		expect(sorted()).toEqual([null, null, null, 'descending']);
		expect(product('sort')).toBe('price down');
		// Another column starts from its first one
		turn('Producto');
		expect(column(0)).toEqual(['Lámpara de palma', 'Libreta cosida', 'Mantel bordado', 'Rebozo de algodón', 'Taza de barro']);
		expect(sorted()).toEqual(['ascending', null, null, null]);
	});

	it('starts as the product says, and leaves a row with no value at the end both ways', () => {
		show({ by: 'price', down: '1', gap: '1' });
		expect(column(3)).toEqual(['$1,450', '$780', '$180', '$120', 'Sin precio']);
		turn('Precio');
		expect(column(3)).toEqual(['$120', '$180', '$780', '$1,450', 'Sin precio']);
	});
});

describe('a Table sorted from its title', () => {
	it('takes its text from the product', () => {
		show({ texts: '1' });
		expect(all('button').filter((one) => (one.getAttribute('aria-label') ?? text(one)) === 'Sort').length).toBe(1);
	});
});

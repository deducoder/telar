// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Pagination from '../Pagination.svelte';

let mounted: Record<string, unknown> | undefined;

const texts = {
	label: 'Páginas',
	previousLabel: 'Anterior',
	nextLabel: 'Siguiente',
	pageLabel: (page: number) => `Página ${page}`,
	countLabel: (page: number, pages: number) => `Página ${page} de ${pages}`
};

function setup(props: Record<string, unknown>) {
	if (mounted) unmount(mounted);
	mounted = mount(Pagination, { target: document.body, props: { href: (page: number) => `/clientes?pagina=${page}`, ...texts, ...props } as never });
	flushSync();
}

/** The numbers and the gaps in order, the open page between brackets. */
const row = () =>
	[...document.querySelectorAll('nav [aria-label], nav span[aria-hidden]')]
		.map((one) => (one.getAttribute('aria-current') === 'page' ? `[${one.textContent}]` : one.textContent))
		.join(' ');

const step = (text: string) => [...document.querySelectorAll('nav a')].find((one) => one.textContent!.trim() === text)!;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Pagination', () => {
	it('says which page is open and links to the first, the last and the ones beside it', () => {
		for (const [pages, table] of [
			[12, ['[1] 2 3 4 5 … 12', '1 [2] 3 4 5 … 12', '1 2 [3] 4 5 … 12', '1 2 3 [4] 5 … 12', '1 … 4 [5] 6 … 12', '1 … 5 [6] 7 … 12', '1 … 6 [7] 8 … 12', '1 … 7 [8] 9 … 12', '1 … 8 [9] 10 11 12', '1 … 8 9 [10] 11 12', '1 … 8 9 10 [11] 12', '1 … 8 9 10 11 [12]']],
			// The least that does not show them all: no gap hides a single page
			[8, ['[1] 2 3 4 5 … 8', '1 [2] 3 4 5 … 8', '1 2 [3] 4 5 … 8', '1 2 3 [4] 5 … 8', '1 … 4 [5] 6 7 8', '1 … 4 5 [6] 7 8', '1 … 4 5 6 [7] 8', '1 … 4 5 6 7 [8]']],
			[7, ['[1] 2 3 4 5 6 7', '1 [2] 3 4 5 6 7', '1 2 [3] 4 5 6 7', '1 2 3 [4] 5 6 7', '1 2 3 4 [5] 6 7', '1 2 3 4 5 [6] 7', '1 2 3 4 5 6 [7]']],
			[2, ['[1] 2', '1 [2]']]
		] as const) {
			table.forEach((expected, i) => {
				setup({ page: i + 1, pages });
				expect(row(), `${i + 1} of ${pages}`).toBe(expected);
			});
		}
		setup({ page: 600, pages: 1200 });
		expect(row()).toBe('1 … 599 [600] 601 … 1200');
		setup({ page: 4, pages: 12 });
		expect([...document.querySelectorAll('nav a')].map((one) => one.getAttribute('href'))).toEqual([3, 1, 2, 3, 4, 5, 12, 5].map((page) => `/clientes?pagina=${page}`));
		expect(step('Anterior').getAttribute('rel')).toBe('prev');
		expect(step('Siguiente').getAttribute('rel')).toBe('next');
	});

	it('takes every text from the product', () => {
		setup({ page: 2, pages: 3, label: 'Pages', previousLabel: 'Previous', nextLabel: 'Next', pageLabel: (page: number) => `Page ${page}`, countLabel: (page: number, pages: number) => `${page} / ${pages}` });
		expect(document.querySelector('nav')!.getAttribute('aria-label')).toBe('Pages');
		expect([...document.querySelectorAll('nav a')].map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim())).toEqual(['Previous', 'Page 1', 'Page 2', 'Page 3', 'Next']);
		expect(document.querySelector('nav [aria-live="polite"]')!.textContent).toBe('2 / 3');
	});

	it('leads nowhere before the first page nor after the last', () => {
		for (const [page, off, on] of [[1, 'Anterior', 'Siguiente'], [12, 'Siguiente', 'Anterior']] as const) {
			setup({ page, pages: 12 });
			expect(step(off).hasAttribute('href'), off).toBe(false);
			expect(step(off).getAttribute('role'), off).toBe('link');
			expect(step(off).getAttribute('aria-disabled'), off).toBe('true');
			expect(step(on).hasAttribute('href'), on).toBe(true);
			expect(step(on).hasAttribute('aria-disabled'), on).toBe(false);
		}
	});

	it('marks the first or the last page when the address asks for one that does not exist', () => {
		setup({ page: 0, pages: 12 });
		expect(row()).toBe('[1] 2 3 4 5 … 12');
		setup({ page: 99, pages: 12 });
		expect(row()).toBe('1 … 8 9 10 11 [12]');
	});

	it('draws nothing with one page or none', () => {
		for (const pages of [0, 1]) {
			setup({ page: 1, pages });
			expect(document.querySelector('nav'), `${pages} pages`).toBeNull();
		}
		setup({ page: 1, pages: 2 });
		expect(document.querySelector('nav')).not.toBeNull();
	});

	it('takes a page that is not a whole number as the one it is in, and what is not a number as the first', () => {
		for (const [page, expected] of [[4.5, '1 2 3 [4] 5 … 12'], [12.9, '1 … 8 9 10 11 [12]'], [NaN, '[1] 2 3 4 5 … 12'], [undefined, '[1] 2 3 4 5 … 12'], ['two', '[1] 2 3 4 5 … 12'], [Infinity, '1 … 8 9 10 11 [12]']] as const) {
			setup({ page, pages: 12 });
			expect(row(), `${page}`).toBe(expected);
			expect([...document.querySelectorAll('nav a[href]')].map((one) => one.getAttribute('href')).filter((one) => !/=\d+$/.test(one!)), `${page}`).toEqual([]);
			expect(document.querySelector('nav [aria-live]')!.textContent, `${page}`).toMatch(/^Página \d+ de 12$/);
		}
	});

	it('counts the last page also when it is not full, and draws nothing when how many there are is not a number', () => {
		// 55 rows of 10 in 10: the last five are in the sixth page
		setup({ page: 5, pages: 5.5 });
		expect(row()).toBe('1 2 3 4 [5] 6');
		expect(step('Siguiente').getAttribute('href')).toBe('/clientes?pagina=6');
		expect(document.querySelector('nav [aria-live]')!.textContent).toBe('Página 5 de 6');
		setup({ page: 1, pages: 1.1 });
		expect(row()).toBe('[1] 2');
		for (const pages of [NaN, undefined, Infinity, -3, 0.4]) {
			setup({ page: 1, pages });
			expect(document.querySelector('nav'), `${pages}`).toBeNull();
		}
	});
});

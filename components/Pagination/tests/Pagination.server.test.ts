// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Pagination from '../Pagination.svelte';

describe('Pagination rendered on the server', () => {
	it('sends each page as a link with its address', () => {
		const { body } = render(Pagination, {
			props: { page: 2, pages: 3, href: (page: number) => `/clientes/${page}`, label: 'Páginas', previousLabel: 'Anterior', nextLabel: 'Siguiente', pageLabel: (page: number) => `Página ${page}`, countLabel: (page: number, pages: number) => `Página ${page} de ${pages}` }
		});
		expect([...body.matchAll(/<a [^>]*?href="([^"]*)"/g)].map((found) => found[1])).toEqual(['/clientes/1', '/clientes/1', '/clientes/2', '/clientes/3', '/clientes/3']);
		expect(body).toMatch(/<a [^>]*href="\/clientes\/2"[^>]*aria-current="page"/);
	});
});

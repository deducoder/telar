// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Contents from '../Contents.svelte';

const items = [
	{ title: 'Inicio', href: '/inicio' },
	{ title: 'Fundamentos', groups: [{ label: 'Color', pages: [{ title: 'Paleta', href: '/paleta' }, { title: 'Neutros', href: '/neutros' }] }, { label: 'Forma', pages: [{ title: 'Radio', href: '/radio' }] }] },
	{ title: 'Piezas', groups: [{ pages: [{ title: 'Botones', href: '/botones' }, { title: 'Listas', href: '/listas' }] }] }
];

describe('Contents rendered on the server', () => {
	const body = render(Contents, { props: { label: 'Documentación', items, current: '/radio' } }).body.replace(/<!--[^>]*-->/g, '');

	// Without script the links are all there is: each one leads to its page by its address, and the open one is marked
	it('draws every page as a link to its address, the open one marked', () => {
		for (const href of ['/inicio', '/paleta', '/neutros', '/radio', '/botones', '/listas']) expect(body).toContain(`href="${href}"`);
		expect(body).toMatch(/<a href="\/radio" aria-current="page">Radio<\/a>/);
	});

	it('draws the group of the open page open and the others closed', () => {
		expect(body.match(/aria-expanded="(true|false)"/g)).toEqual(['aria-expanded="false"', 'aria-expanded="true"', 'aria-expanded="false"']);
	});
});

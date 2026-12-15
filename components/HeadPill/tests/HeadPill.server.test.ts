// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import HeadPill from '../HeadPill.svelte';

const CODE = 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160Z';
const MORE = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320Z';
const actions = [
	{ label: 'Leer código', icon: CODE, href: '/codigo' },
	{ label: 'Más opciones', icon: MORE }
];

describe('HeadPill rendered on the server', () => {
	const body = render(HeadPill, { props: { label: 'Acciones de la página', actions } }).body.replace(/<!--[^>]*-->/g, '');

	it('draws its actions together in the pill, a group with the name it is given', () => {
		expect(body).toMatch(/^<div class="t-headpill" role="group" aria-label="Acciones de la página">.*<\/div>$/s);
		expect(body.match(/class="t-iconbtn t-iconbtn--plain"/g)).toHaveLength(2);
	});

	// Without script the link is all there is: it leads to its page by its address
	it('draws the action with an address as a link that leads to its page without JavaScript', () => {
		expect(body).toMatch(/<a class="t-iconbtn t-iconbtn--plain" href="\/codigo" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="[^"]+"><\/path><\/svg><\/a>/);
	});

	it('draws the action without an address as a button', () => {
		expect(body).toMatch(/<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="[^"]+"><\/path><\/svg><\/button>/);
	});
});

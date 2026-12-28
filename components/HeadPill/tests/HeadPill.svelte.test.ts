// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import HeadPill from '../HeadPill.svelte';
import Own from './Own.test.svelte';

let mounted: Record<string, unknown>[] = [];

/** The pill with the buttons of the product: a link, a `Menu` and a button that opens a `Sheet` of its own. */
function showOwn() {
	mounted.push(mount(Own, { target: document.body }));
	flushSync();
	return document.querySelector<HTMLElement>('.t-headpill')!;
}

const named = (name: string) => document.querySelector<HTMLElement>(`.t-headpill .t-iconbtn[aria-label="${name}"]`)!;

const width = (px: number) => {
	window.matchMedia = ((query: string) => ({ matches: px >= Number(/min-width: (\d+)px/.exec(query)?.[1] ?? Infinity), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
};

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
});

describe('HeadPill with the buttons of the product', () => {
	// The same elements and attributes as the pill a product wrote by hand, so nothing moves when it changes to the component
	it('draws the markup of the pill written by hand, with nothing but the buttons inside', () => {
		const button = (name: string) => `<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="${name}"></button>`;
		const children = createRawSnippet(() => ({ render: () => button('Más opciones') }));
		mounted.push(mount(HeadPill, { target: document.body, props: { label: 'Acciones de la página', children } }));
		flushSync();
		expect(document.body.innerHTML.replace(/<!--[^>]*-->/g, '')).toBe(`<div class="t-headpill" role="group" aria-label="Acciones de la página">${button('Más opciones')}</div>`);
	});

	it('groups them in the pill in the order they are written, with the name of the group', () => {
		width(390);
		const pill = showOwn();
		expect([pill.getAttribute('role'), pill.getAttribute('aria-label')]).toEqual(['group', 'Acciones de la página']);
		expect([...pill.querySelectorAll('.t-iconbtn')].map((one) => one.getAttribute('aria-label'))).toEqual(['Leer código', 'Crear', 'Filtrar']);
		expect(named('Leer código').getAttribute('href')).toBe('/codigo');
	});

	it.each([390, 1280])('opens the Menu of the product at %i wide', (px) => {
		width(px);
		showOwn();
		expect(named('Crear').getAttribute('aria-haspopup')).toBe('menu');
		named('Crear').click();
		flushSync();
		expect(named('Crear').getAttribute('aria-expanded')).toBe('true');
		expect(document.querySelectorAll('.t-menu-wrap:not(.is-closed) [role="menuitem"]')).toHaveLength(2);
	});

	it('opens nothing of its own: the button of the product opens its Sheet', () => {
		width(390);
		showOwn();
		expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(0);
		named('Filtrar').click();
		flushSync();
		expect([...document.querySelectorAll('[role="dialog"]')].map((one) => one.getAttribute('aria-label'))).toEqual(['Filtros']);
	});
});

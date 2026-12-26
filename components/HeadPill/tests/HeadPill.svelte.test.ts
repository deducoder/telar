// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import HeadPill from '../HeadPill.svelte';
import Own from './Own.test.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';

const CODE = 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160Z';
const MORE = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320Z';

let mounted: Record<string, unknown>[] = [];

function show(actions: Record<string, unknown>[]) {
	mounted.push(mount(HeadPill, { target: document.body, props: { label: 'Acciones de la página', actions } as never }));
	flushSync();
}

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

describe('HeadPill', () => {
	it('groups its actions in the pill, with the name of the group', () => {
		show([{ label: 'Leer código', icon: CODE }, { label: 'Más opciones', icon: MORE }]);
		const pill = document.querySelector('.t-headpill')!;
		expect(pill.getAttribute('role')).toBe('group');
		expect(pill.getAttribute('aria-label')).toBe('Acciones de la página');
		expect(pill.children).toHaveLength(2);
		for (const action of pill.children) expect([...action.classList]).toEqual(['t-iconbtn', 't-iconbtn--plain']);
	});

	// The same elements and attributes as the pill a product wrote by hand, so nothing moves when it changes to the component
	it('draws the markup of the pill written by hand', () => {
		show([{ label: 'Leer código', icon: CODE }, { label: 'Más opciones', icon: MORE }]);
		const button = (name: string, d: string) =>
			`<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="${name}"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="${d}"></path></svg></button>`;
		expect(document.body.innerHTML.replace(/<!--[^>]*-->/g, '')).toBe(
			`<div class="t-headpill" role="group" aria-label="Acciones de la página">${button('Leer código', CODE)}${button('Más opciones', MORE)}</div>`
		);
		// Nothing but its actions inside: no text between them that would add space
		expect(document.querySelector('.t-headpill')!.textContent).toBe('');
	});

	it('names each action and hides its icon from a screen reader', () => {
		show([{ label: 'Leer código', icon: CODE, href: '/codigo' }, { label: 'Más opciones', icon: MORE }]);
		const [first, second] = document.querySelectorAll('.t-headpill > .t-iconbtn');
		expect(first.getAttribute('aria-label')).toBe('Leer código');
		expect(second.getAttribute('aria-label')).toBe('Más opciones');
		expect(first.querySelector('svg.t-ico')!.getAttribute('aria-hidden')).toBe('true');
		expect(first.querySelector('svg')!.getAttribute('viewBox')).toBe('0 -960 960 960');
		expect(first.querySelector('path')!.getAttribute('d')).toBe(CODE);
		expect(second.querySelector('path')!.getAttribute('d')).toBe(MORE);
	});

	it('calls the action of a button when it is touched', () => {
		const onclick = vi.fn();
		show([{ label: 'Leer código', icon: CODE }, { label: 'Más opciones', icon: MORE, onclick }]);
		const [first, second] = document.querySelectorAll<HTMLButtonElement>('.t-headpill > button');
		expect(second.getAttribute('type')).toBe('button');
		first.click();
		expect(onclick).not.toHaveBeenCalled();
		second.click();
		expect(onclick).toHaveBeenCalledTimes(1);
	});

	it('leads to its page with a link when an action has an address', () => {
		show([{ label: 'Leer código', icon: CODE, href: '/codigo' }, { label: 'Más opciones', icon: MORE }]);
		const link = document.querySelector('.t-headpill > a')!;
		expect(link.getAttribute('href')).toBe('/codigo');
		expect(document.querySelectorAll('.t-headpill > button')).toHaveLength(1);
	});

	it('does not act when an action is disabled', () => {
		const onclick = vi.fn();
		show([{ label: 'Leer código', icon: CODE, onclick, disabled: true }, { label: 'Más opciones', icon: MORE }]);
		const [first, second] = document.querySelectorAll<HTMLButtonElement>('.t-headpill > button');
		expect(first.disabled).toBe(true);
		expect(second.disabled).toBe(false);
		first.click();
		expect(onclick).not.toHaveBeenCalled();
	});

	it('does not lead anywhere when an action is disabled, even with an address', () => {
		show([{ label: 'Leer código', icon: CODE, href: '/codigo', disabled: true }, { label: 'Más opciones', icon: MORE }]);
		expect(document.querySelector('.t-headpill > a')).toBeNull();
		const first = document.querySelector<HTMLButtonElement>('.t-headpill > button')!;
		expect(first.getAttribute('aria-label')).toBe('Leer código');
		expect(first.disabled).toBe(true);
	});

	it('opens the menu of an action that has options, and tells the product which one was chosen', async () => {
		window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
		const onselect = vi.fn();
		show([
			{ label: 'Crear', icon: CODE, menu: { title: 'Crear', closeLabel: 'Cerrar', actions: [{ value: 'product', label: 'Producto' }, { value: 'combo', label: 'Combo' }], onselect } },
			{ label: 'Secciones', icon: MORE, href: '/secciones' }
		]);
		const pill = document.querySelector('.t-headpill')!;
		const [first, second] = pill.querySelectorAll(':scope > .t-iconbtn');
		// A half like the others, announced by its name and as what opens a menu
		expect(first.tagName).toBe('BUTTON');
		expect([...first.classList]).toEqual(['t-iconbtn', 't-iconbtn--plain']);
		expect(first.getAttribute('aria-label')).toBe('Crear');
		expect(first.getAttribute('aria-haspopup')).toBeTruthy();
		expect(first.querySelector('path')!.getAttribute('d')).toBe(CODE);
		expect(second.tagName).toBe('A');
		expect(pill.querySelectorAll(':scope > .t-iconbtn')).toHaveLength(2);
		(first as HTMLButtonElement).click();
		flushSync();
		const option = [...document.querySelectorAll<HTMLElement>('button, [role="menuitem"]')].find((one) => one.textContent?.trim() === 'Combo')!;
		expect(option).toBeDefined();
		option.click();
		flushSync();
		await new Promise((done) => setTimeout(done, 400));
		expect(onselect).toHaveBeenCalledWith('combo');
	});
});

describe('HeadPill with the buttons of the product', () => {
	it('groups them in the pill in the order they are written, with the name of the group', () => {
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

describe('the actions of HeadPill, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	const actions = [{ label: 'Leer código', icon: CODE }, { label: 'Crear', icon: MORE, menu: { title: 'Crear', closeLabel: 'Cerrar', actions: [{ value: 'product', label: 'Producto' }] } }];
	beforeEach(() => {
		forgetDeprecations();
		mode.development = true;
		width(390);
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		mode.development = true;
		warn.mockRestore();
	});

	it('warn once in development that they are removed in v0.16.0 and what to use, and work the same', () => {
		show(actions);
		show(actions);
		expect(warn.mock.calls).toEqual([['HeadPill: `actions` is deprecated, use `children`; it is removed in v0.16.0.']]);
		expect(document.querySelectorAll('.t-headpill > .t-iconbtn')).toHaveLength(4);
	});

	it('do not warn in production', () => {
		mode.development = false;
		show(actions);
		expect(document.querySelectorAll('.t-headpill > .t-iconbtn')).toHaveLength(2);
		expect(warn).not.toHaveBeenCalled();
	});

	it('do not warn a product that puts its own buttons', () => {
		mounted.push(mount(HeadPill, { target: document.body, props: { label: 'Acciones de la página', children: createRawSnippet(() => ({ render: () => '<button type="button">Leer</button>' })) } }));
		flushSync();
		expect(document.querySelector('.t-headpill > button')!.textContent).toBe('Leer');
		expect(warn).not.toHaveBeenCalled();
	});
});

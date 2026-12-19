// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Contents from '../Contents.svelte';

const items = [
	{ title: 'Inicio', href: '/inicio' },
	{
		title: 'Fundamentos',
		groups: [
			{ label: 'Color', pages: [{ title: 'Paleta', href: '/paleta' }, { title: 'Neutros', href: '/neutros' }] },
			{ label: 'Forma', pages: [{ title: 'Radio', href: '/radio' }] }
		]
	},
	{ title: 'Piezas', groups: [{ pages: [{ title: 'Botones', href: '/botones' }, { title: 'Listas', href: '/listas' }] }] }
];

let mounted: Record<string, unknown>[] = [];

// jsdom draws nothing, so it has no `scrollIntoView`: a section that opens asks for it to bring its first pages into view
beforeEach(() => {
	Element.prototype.scrollIntoView = vi.fn();
});

function show(current?: string) {
	mounted.push(mount(Contents, { target: document.body, props: { label: 'Documentación', items, current } }));
	flushSync();
}

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
});

/** What each header says and whether its section is open. */
const heads = () => [...document.querySelectorAll('.t-contents-head')].map((one) => [one.textContent!.replace(/\s+/g, ' ').trim(), one.getAttribute('aria-expanded') === 'true']);

/** The pages a person sees, by what they say, and the labels of their families with a #. */
const seen = () =>
	[...document.querySelectorAll('nav.t-contents :is(a, .t-contents-group)')]
		.filter((one) => (one.closest('.t-contents-level') as HTMLElement | null)?.style.display !== 'none')
		.map((one) => (one.matches('.t-contents-group') ? `# ${one.textContent}` : one.textContent!.trim()));

describe('Contents', () => {
	it('is a nav with its name: the loose pages, and each section with how many pages it has and its pages under the label of their family', () => {
		show('/radio');
		expect(document.querySelector('nav.t-contents')!.getAttribute('aria-label')).toBe('Documentación');
		expect(heads()).toEqual([['Fundamentos 3', true], ['Piezas 2', false]]);
		expect(seen()).toEqual(['Inicio', '# Color', 'Paleta', 'Neutros', '# Forma', 'Radio']);
		expect(document.querySelector('a[href="/paleta"]')!.closest('.t-contents-level')).not.toBeNull();
	});

	it('marks the open page and opens its section', () => {
		show('/listas');
		expect(heads()).toEqual([['Fundamentos 3', false], ['Piezas 2', true]]);
		expect([...document.querySelectorAll('a[aria-current="page"]')].map((one) => one.textContent)).toEqual(['Listas']);
	});

	it('opens the first section when the open page is in none, as a loose page', () => {
		show('/inicio');
		expect(heads()).toEqual([['Fundamentos 3', true], ['Piezas 2', false]]);
		expect(document.querySelector('a[href="/inicio"]')!.getAttribute('aria-current')).toBe('page');
	});

	it('opens a closed section with its header and closes the other, and closes the open one with it again', () => {
		show('/radio');
		const head = (n: number) => document.querySelectorAll<HTMLButtonElement>('button.t-contents-head')[n];
		head(1).click();
		flushSync();
		expect(heads()).toEqual([['Fundamentos 3', false], ['Piezas 2', true]]);
		expect(seen()).toEqual(['Inicio', 'Botones', 'Listas']);
		head(1).click();
		flushSync();
		expect(heads()).toEqual([['Fundamentos 3', false], ['Piezas 2', false]]);
		expect(seen()).toEqual(['Inicio']);
		// Each header says which pages it opens
		expect(document.getElementById(head(0).getAttribute('aria-controls')!)!.matches('.t-contents-level')).toBe(true);
	});

	it('opens the section of the page the product opens next, with the list already drawn', () => {
		const props = $state({ label: 'Documentación', items, current: '/radio' });
		mounted.push(mount(Contents, { target: document.body, props }));
		flushSync();
		props.current = '/listas';
		flushSync();
		expect(heads()).toEqual([['Fundamentos 3', false], ['Piezas 2', true]]);
		expect(seen()).toEqual(['Inicio', 'Botones', 'Listas']);
	});

	it('keeps the open section open when the product adds a section before it', () => {
		const props = $state({ label: 'Documentación', items, current: '/listas' });
		mounted.push(mount(Contents, { target: document.body, props }));
		flushSync();
		props.items = [items[0], { title: 'Novedades', groups: [{ pages: [{ title: 'Diciembre', href: '/diciembre' }] }] }, items[1], items[2]];
		flushSync();
		expect(heads()).toEqual([['Novedades 1', false], ['Fundamentos 3', false], ['Piezas 2', true]]);
	});

	it('opens the page of a section that has one from its name, and folds it only from its arrow', () => {
		const withPage = [{ title: 'Instalar', href: '/instalar', groups: [{ pages: [{ title: 'Linux', href: '/linux' }, { title: 'Mac', href: '/mac' }] }] }, items[2]];
		mounted.push(mount(Contents, { target: document.body, props: { label: 'Documentación', items: withPage, current: '/instalar', openLabel: (title: string) => `Páginas de ${title}` } }));
		flushSync();
		const name = document.querySelector<HTMLAnchorElement>('.t-contents-head > a')!;
		const arrow = document.querySelector<HTMLButtonElement>('.t-contents-head > button')!;
		expect(name.getAttribute('href')).toBe('/instalar');
		expect(name.textContent!.replace(/\s+/g, ' ').trim()).toBe('Instalar 2');
		expect(name.getAttribute('aria-current')).toBe('page');
		expect(arrow.getAttribute('aria-label')).toBe('Páginas de Instalar');
		// Its own page is open, so the section is open
		expect(arrow.getAttribute('aria-expanded')).toBe('true');
		expect(document.getElementById(arrow.getAttribute('aria-controls')!)!.matches('.t-contents-level')).toBe(true);
		// The name leads to its page and does not fold
		name.addEventListener('click', (event) => event.preventDefault(), { once: true });
		name.click();
		flushSync();
		expect(arrow.getAttribute('aria-expanded')).toBe('true');
		arrow.click();
		flushSync();
		expect(arrow.getAttribute('aria-expanded')).toBe('false');
		// Folded, only the name of the section is left, still a link
		expect(seen()).toEqual(['Instalar 2']);
	});
});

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

// jsdom draws nothing, so it has no `scrollIntoView`: a group that opens asks for it to bring its row and its pages into view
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

/** What each row that folds says and whether it is open. */
const heads = () => [...document.querySelectorAll('.t-contents-head')].map((one) => [one.textContent!.replace(/\s+/g, ' ').trim(), one.getAttribute('aria-expanded') === 'true']);

/** The pages a person sees, by what they say, and the fixed names of the sections with a #. */
const seen = () =>
	[...document.querySelectorAll('nav.t-contents :is(a, .t-contents-group)')]
		.filter((one) => (one.closest('.t-contents-level') as HTMLElement | null)?.style.display !== 'none')
		.map((one) => (one.matches('.t-contents-group') ? `# ${one.textContent}` : one.textContent!.trim()));

const head = (n: number) => document.querySelectorAll<HTMLButtonElement>('button.t-contents-head')[n];

describe('Contents', () => {
	it('is a nav with its name: the loose pages, the fixed name of a section over its groups, and a section whose groups have no name as a row, none with a count', () => {
		show('/radio');
		expect(document.querySelector('nav.t-contents')!.getAttribute('aria-label')).toBe('Documentación');
		expect(heads()).toEqual([['Color', false], ['Forma', true], ['Piezas', false]]);
		expect(seen()).toEqual(['Inicio', '# Fundamentos', 'Radio']);
		// The name of the section names what goes under it, and does not fold
		const section = document.querySelector('[role="group"]')!;
		expect(document.getElementById(section.getAttribute('aria-labelledby')!)!.textContent).toBe('Fundamentos');
		expect([...section.querySelectorAll('button')].map((one) => one.textContent!.trim())).toEqual(['Color', 'Forma']);
		expect(section.querySelector('.t-contents-group')!.matches('button, :has(button)')).toBe(false);
	});

	it('marks the open page and opens its group', () => {
		show('/listas');
		expect(heads()).toEqual([['Color', false], ['Forma', false], ['Piezas', true]]);
		expect([...document.querySelectorAll('a[aria-current="page"]')].map((one) => one.textContent)).toEqual(['Listas']);
	});

	it('opens no group when the open page is in none, as a loose page', () => {
		show('/inicio');
		expect(heads()).toEqual([['Color', false], ['Forma', false], ['Piezas', false]]);
		expect(document.querySelector('a[href="/inicio"]')!.getAttribute('aria-current')).toBe('page');
	});

	it('opens a closed group with its row and closes the other, and closes the open one with it again', () => {
		show('/radio');
		head(0).click();
		flushSync();
		expect(heads()).toEqual([['Color', true], ['Forma', false], ['Piezas', false]]);
		expect(seen()).toEqual(['Inicio', '# Fundamentos', 'Paleta', 'Neutros']);
		head(2).click();
		flushSync();
		expect(heads()).toEqual([['Color', false], ['Forma', false], ['Piezas', true]]);
		head(2).click();
		flushSync();
		expect(seen()).toEqual(['Inicio', '# Fundamentos']);
		// Each row says which pages it opens
		for (const n of [0, 1, 2]) expect(document.getElementById(head(n).getAttribute('aria-controls')!)).toBe(head(n).nextElementSibling);
	});

	it('opens the group of the page the product opens next, with the list already drawn', () => {
		const props = $state({ label: 'Documentación', items, current: '/radio' });
		mounted.push(mount(Contents, { target: document.body, props }));
		flushSync();
		props.current = '/listas';
		flushSync();
		expect(heads()).toEqual([['Color', false], ['Forma', false], ['Piezas', true]]);
	});

	it('keeps the open group open when the product adds a section before it, also one with a group of the same name', () => {
		const props = $state({ label: 'Documentación', items, current: '/radio' });
		mounted.push(mount(Contents, { target: document.body, props }));
		flushSync();
		props.items = [items[0], { title: 'Novedades', groups: [{ label: 'Forma', pages: [{ title: 'Diciembre', href: '/diciembre' }] }] }, items[1], items[2]];
		flushSync();
		expect(heads()).toEqual([['Forma', false], ['Color', false], ['Forma', true], ['Piezas', false]]);
	});

	it('leaves in view the pages without a group of a section that has groups', () => {
		const mixed = [{ title: 'Guías', groups: [{ pages: [{ title: 'Resumen', href: '/resumen' }] }, { label: 'Ajustes', pages: [{ title: 'Idioma', href: '/idioma' }] }] }];
		mounted.push(mount(Contents, { target: document.body, props: { label: 'Documentación', items: mixed, current: '/resumen' } }));
		flushSync();
		expect(heads()).toEqual([['Ajustes', false]]);
		expect(seen()).toEqual(['# Guías', 'Resumen']);
	});

	it('opens the page of a section with groups from its fixed name', () => {
		const withPage = [{ ...items[1], href: '/fundamentos' }];
		mounted.push(mount(Contents, { target: document.body, props: { label: 'Documentación', items: withPage, current: '/fundamentos' } }));
		flushSync();
		const name = document.querySelector<HTMLAnchorElement>('.t-contents-group > a')!;
		expect([name.textContent, name.getAttribute('href'), name.getAttribute('aria-current')]).toEqual(['Fundamentos', '/fundamentos', 'page']);
		expect(heads()).toEqual([['Color', false], ['Forma', false]]);
	});

	it('opens the page of a section that has one from its name, and folds it only from its arrow', () => {
		const withPage = [{ title: 'Instalar', href: '/instalar', groups: [{ pages: [{ title: 'Linux', href: '/linux' }, { title: 'Mac', href: '/mac' }] }] }, items[2]];
		mounted.push(mount(Contents, { target: document.body, props: { label: 'Documentación', items: withPage, current: '/instalar', openLabel: (title: string) => `Páginas de ${title}` } }));
		flushSync();
		const name = document.querySelector<HTMLAnchorElement>('.t-contents-head > a')!;
		const arrow = document.querySelector<HTMLButtonElement>('.t-contents-head > button')!;
		expect(name.getAttribute('href')).toBe('/instalar');
		expect(name.textContent).toBe('Instalar');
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
		expect(seen()).toEqual(['Instalar']);
	});
});

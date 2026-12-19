// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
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
});

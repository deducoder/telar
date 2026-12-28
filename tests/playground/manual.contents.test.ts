// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readHeadings, slug } from './manual/contents';

afterEach(() => {
	document.body.innerHTML = '';
});

function page(html: string): HTMLElement {
	document.body.innerHTML = `<div class="telar" data-theme="light"><div id="root">${html}</div></div>`;
	return document.getElementById('root')!;
}

describe('slug', () => {
	it('makes an address-safe name from a heading: lowercase, no accents, words joined by one dash', () => {
		expect(slug('Pill and segmented')).toBe('pill-and-segmented');
		expect(slug('Sección · Línea 112')).toBe('seccion-linea-112');
		expect(slug("What's new · sheet")).toBe('what-s-new-sheet');
		expect(slug('¡¿?!')).toBe('section');
	});
});

describe('readHeadings', () => {
	it('lists the h2 as sections and the h3 as sub-sections, in the order of the page, and leaves the h1 and the h4 out', () => {
		const root = page('<h1>Titulo</h1><h2>Uno</h2><h3>Uno A</h3><h4>Detalle</h4><h2>Dos</h2>');
		expect(readHeadings(root).map(({ title, sub }) => [title, sub ?? false])).toEqual([
			['Uno', false],
			['Uno A', true],
			['Dos', false]
		]);
	});

	it('leaves out the titles that an example or a table of states draws, also in the mode of the page', () => {
		const root = page('<h2>Uno</h2><div data-state-table><div class="telar" data-stage><h3>Filtros</h3></div></div><h3>Dos</h3>');
		expect(readHeadings(root).map(({ title }) => title)).toEqual(['Uno', 'Dos']);
	});

	it('gives each heading an id made of its text, and the id of the list is the one of the heading', () => {
		const root = page('<h2>Pill and segmented</h2><h3>Common choices</h3>');
		const sections = readHeadings(root);
		expect(sections.map((one) => one.id)).toEqual(['pill-and-segmented', 'common-choices']);
		expect(root.querySelector('h2')!.id).toBe('pill-and-segmented');
	});

	it('keeps the id a heading already has and never repeats one, so the same title twice gets a number', () => {
		const root = page('<h2 id="mine">Reglas</h2><h2>Reglas</h2><h2>Reglas</h2><div id="reglas-3"></div>');
		expect(readHeadings(root).map((one) => one.id)).toEqual(['mine', 'reglas', 'reglas-2']);
	});

	it('gives the same ids when it reads the page again', () => {
		const root = page('<h2>Uno</h2><h2>Uno</h2>');
		const first = readHeadings(root).map((one) => one.id);
		expect(readHeadings(root).map((one) => one.id)).toEqual(first);
	});

	it('leaves out the headings of the examples: the states of a gallery and the frames in a mode of their own', () => {
		const root = page(
			'<h2>Pieza</h2><section data-state="Default"><h2>Negocio uno</h2><h3>Elementos</h3></section><div class="telar" data-theme="dark"><h3>Dentro del marco</h3></div><h3>Subsección</h3>'
		);
		expect(readHeadings(root).map((one) => one.title)).toEqual(['Pieza', 'Subsección']);
	});

	it('collapses the spaces of a title and skips an empty one', () => {
		const root = page('<h2>  Dos\n   palabras </h2><h2>   </h2>');
		expect(readHeadings(root).map((one) => one.title)).toEqual(['Dos palabras']);
	});
});

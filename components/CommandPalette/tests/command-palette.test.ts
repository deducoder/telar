import { describe, expect, it } from 'vitest';
import { find } from '../command-palette';

const entry = (title: string, kind?: string, names?: string[]) => ({ id: `${kind}:${title}`, title, kind, names });
const items = [
	entry('Color roles', 'Páginas'),
	entry('Iconography', 'Páginas'),
	entry('Selection', 'Páginas'),
	entry('Option group', 'Piezas', ['OptionGroup']),
	entry('Icon', 'Piezas'),
	entry('Silicon chip', 'Piezas')
];
const actions = [entry('Cambiar tema', undefined, ['theme', 'modo oscuro'])];
const titles = (text: string) => find(items, actions, text).map((one) => one.title);

describe('matching in a command palette', () => {
	it('finds by part of a name, ignoring case and accents', () => {
		expect(titles('SÉLECT')).toEqual(['Selection']);
		expect(titles('ÍCONOGRAPHY')).toEqual(['Iconography']);
		expect(titles('iconografía')).toEqual([]);
	});

	it('finds by the other names of an entry too, and finds the actions', () => {
		expect(titles('optiongroup')).toEqual(['Option group']);
		expect(titles('oscuro')).toEqual(['Cambiar tema']);
	});

	it('puts first the names that start with the text; among equals, the kinds in the order the product gives them, and the actions last', () => {
		expect(titles('ico')).toEqual(['Iconography', 'Icon', 'Silicon chip']);
		expect(find(items, [entry('Icon theme')], 'icon').map((one) => one.id)).toEqual(['Páginas:Iconography', 'Piezas:Icon', 'undefined:Icon theme', 'Piezas:Silicon chip']);
		// A page that only contains the text goes after a piece that starts with it
		expect(titles('o').slice(0, 1)).toEqual(['Option group']);
	});

	it('finds nothing for a text that matches no name, and lists nothing for an empty text', () => {
		expect(titles('zzzz')).toEqual([]);
		expect(titles('   ')).toEqual([]);
	});
});

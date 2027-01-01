// Which surface each size of screen uses, said the same on every page where one is chosen
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs as dialog } from './manual/docs/dialog';
import { docs as menus } from './manual/docs/menus-and-dialogs';
import { docs as sheets } from './manual/docs/sheets';
import { docs as sidePanel } from './manual/docs/side-panel';

const pages = { sheets, dialog, 'side-panel': sidePanel };
const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

const DETAIL = [
	['El detalle de un elemento, en el teléfono', 'Sheet'],
	['El detalle de un elemento, en tableta', 'Dialog'],
	['El detalle de un elemento, en computadora', 'Side panel']
];
const TASK = [
	['Una tarea corta con campos, en el teléfono', 'Sheet'],
	['Una tarea corta con campos, en tableta y computadora', 'Dialog']
];

describe('the surface of each size of screen', () => {
	it.each(Object.entries(pages))('is told whole in Which one of %s: the detail, the short task and the question', (_, docs) => {
		for (const row of [...DETAIL, ...TASK, ['Confirmar una pérdida o una decisión que no se deshace', 'Dialog']]) expect(docs.which?.rows).toContainEqual(row);
	});

	it('is told in the page of Dialog in order, up to the detail with several columns, and that the product chooses', () => {
		expect(dialog.which!.rows.map(([need, use]) => [need, use])).toEqual([...TASK, ['Confirmar una pérdida o una decisión que no se deshace', 'Dialog'], ...DETAIL, ['Un detalle ancho, a varias columnas, en computadora', 'Dialog']]);
		expect(dialog.rules!.join(' ')).toContain('El producto elige cuál muestra');
	});

	it('gives a short step a dialog out of the phone in Menus too', () => {
		expect(menus.which!.rows.map(([need, use]) => [need, use])).toContainEqual(['El mismo paso, en tableta y computadora', 'Dialog']);
	});

	it('is chosen by the product: no piece turns into another', () => {
		for (const [id, docs] of Object.entries(pages)) expect(JSON.stringify(docs), id).toMatch(/[Ee]l producto elige/);
	});

	it('leaves the side panel to the computer in Screens and order, and tells the sheet of a detail in the README of each piece', () => {
		expect(read('./manual/pages/foundations/screens-and-order.svelte')).toContain('en tableta, el producto usa un diálogo, y en computadora, un diálogo o un panel lateral');
		for (const name of ['Sheet', 'Dialog', 'SidePanel']) {
			const text = read(`../../components/${name}/README.md`);
			for (const other of ['`Sheet`', '`Dialog`', '`SidePanel`'].filter((one) => one !== `\`${name}\``)) expect(text, name).toContain(other);
		}
	});
});

describe('the manual', () => {
	it('announces nothing that leaves: what was deprecated is already gone', () => {
		const all = import.meta.glob<string>(['./manual/docs/**/*.{ts,svelte}', './manual/pages/**/*.svelte'], { eager: true, query: '?raw', import: 'default' });
		expect(Object.keys(all).length).toBeGreaterThan(100);
		for (const [file, text] of Object.entries(all)) expect(text, file).not.toMatch(/se quitan? en (la )?v0\.\d+|\bdeprecad[oa]s? desde/);
	});
});

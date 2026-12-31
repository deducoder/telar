import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { components } from '../guard/components';
import { listed } from '../guard/components-readme';
import { apiOf } from './manual/api';
import { takesNoProps } from './manual/props';
import { examplesOf } from './drawn';
import type { Docs } from './manual/docs/types';
import { renamedSections } from './manual/routes';

const pages = Object.entries(import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' }))
	.filter(([, docs]) => docs)
	.map(([file, docs]) => ({ name: file.replace(/^.*\/|\.ts$/g, ''), docs }));
const names = components(fileURLToPath(new URL('../../', import.meta.url))).map(({ name }) => name);

/** The components each section presents, by the page and the address of the section. */
const presented = pages.flatMap(({ name, docs }) => docs.sections.flatMap((section) => (section.components ?? []).map((component) => ({ component, at: `${name}#${section.id}` }))));

describe('the components the sections of the manual present', () => {
	it('are components of the package, and each one is presented in only one section of the whole manual', () => {
		expect(presented.length).toBeGreaterThan(50);
		expect(presented.filter(({ component }) => !names.includes(component))).toEqual([]);
		expect(presented.filter(({ component }, at) => presented.findIndex((one) => one.component === component) !== at)).toEqual([]);
	});

	it('include every component that an example of the manual shows', () => {
		const shown = new Set(pages.flatMap(({ docs }) => docs.sections.flatMap((section) => section.blocks.flatMap((block) => ((block.type === 'demo' || block.type === 'states') && names.includes(block.piece) ? [block.piece] : [])))));
		const missing = [...shown].filter((piece) => !presented.some(({ component }) => component === piece));
		// Its place is Screen flows, a page of Foundations
		expect(missing).toEqual(['FlowScreen']);
	});

	it('are none in what is only classes, a rule or a screen made of other pieces', () => {
		const without = ['footer', 'locked-row'];
		expect(pages.filter(({ docs }) => !docs.sections.some((section) => section.components)).map(({ name }) => name).sort()).toEqual(without.sort());
		const classes = { buttons: ['decision-pair'], feedback: ['empty-state', 'state-head', 'loading-and-progress'], lists: ['row', 'section-head'], 'menus-and-dialogs': ['action-sheet'], selection: ['check-and-radio', 'choice-row', 'swatch'] };
		for (const [name, ids] of Object.entries(classes)) for (const id of ids) {
			const section = pages.find((page) => page.name === name)!.docs.sections.find((one) => one.id === id);
			expect(section, `${name}#${id}`).toBeDefined();
			expect(section!.components, `${name}#${id}`).toBeUndefined();
		}
	});
});

describe('the props, the snippets and the events of a component, as its README writes them', () => {
	const readme = [
		'# Probe\n\nWhat it is.\n\n## Use\n\n| `no` | not its API |\n',
		"## Props\n\n| Prop | Tipo | Por omisión | |\n|---|---|---|---|\n| `one` | `'a' \\| 'b'` | obligatorio | con `two`, menos de <1>; se quita en la v0.16.0 |\n\nCada `one` lleva algo.\n",
		'## Snippets\n\n| Snippet | |\n|---|---|\n| `children` | |\n',
		'## Internal props\n\n| Prop | Para |\n|---|---|\n| `internalOne` | `Sheet` |\n',
		'## Tests\n\n| Archivo | |\n|---|---|\n| `tests/a.ts` | |\n'
	].join('\n');

	it('are its tables and what goes with them, cell by cell, with its code as code and no tag of its text taken as one', () => {
		expect(apiOf(readme)).toEqual([
			{
				heading: 'Props',
				blocks: [
					{ head: ['Prop', 'Tipo', 'Por omisión', ''], rows: [['<code>one</code>', "<code>'a' | 'b'</code>", 'obligatorio', 'con <code>two</code>, menos de &lt;1&gt;; se quita en la v0.16.0']] },
					{ text: 'Cada <code>one</code> lleva algo.' }
				]
			},
			{ heading: 'Snippets', blocks: [{ head: ['Snippet', ''], rows: [['<code>children</code>', '']] }] }
		]);
	});

	it('name in the manual the same ones as the README of every component it presents, with every cell of each row', () => {
		for (const { component } of presented) {
			const text = readFileSync(new URL(`../../components/${component}/README.md`, import.meta.url), 'utf8');
			const tables = apiOf(text).flatMap(({ blocks }) => blocks.flatMap((block) => ('rows' in block ? [block] : [])));
			expect(tables.flatMap(({ rows }) => rows.map(([name]) => name.replace(/<\/?code>/g, ''))), component).toEqual(listed(text, ['Props', 'Snippets', 'Events']));
			// Only a component whose source declares no props has no table
			expect(tables.length > 0, component).toBe(!takesNoProps(readFileSync(new URL(`../../components/${component}/${component}.svelte`, import.meta.url), 'utf8')));
			for (const { head, rows } of tables) for (const row of rows) expect(row.length, `${component}: ${row[0]}`).toBe(head.length);
			// What this reader does not know how to draw would be read as text
			expect(JSON.stringify(apiOf(text)), component).not.toMatch(/`|\]\(|\*\*|\\n- /);
		}
	});
});

describe('the examples of the pages of components', () => {
	const sources = import.meta.glob<string>('./manual/docs/*/*.svelte', { eager: true, query: '?raw', import: 'default' });

	it('have an address of their own in their page, the states of a screen and the box that gathers them too', () => {
		for (const { name, docs } of pages) {
			const ids = docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'states' ? [block.id, ...examplesOf(block)] : block.type === 'try' ? [block.id] : examplesOf(block))));
			expect(ids.filter((id, at) => ids.indexOf(id) !== at), name).toEqual([]);
		}
	});

	it('that moved into the one that gathers its states have an address that leads there', () => {
		const led = Object.entries(renamedSections).flatMap(([path, moved]) => Object.entries(moved).flatMap(([old, now]) => (now.startsWith('#demo-') ? [{ name: path.replace(/^components\//, ''), old, now }] : [])));
		expect(led.length).toBeGreaterThan(0);
		for (const { name, old, now } of led) {
			const blocks = pages.find((page) => page.name === name)!.docs.sections.flatMap((section) => section.blocks);
			const ids = blocks.flatMap((block) => (block.type === 'states' ? [block.id, ...examplesOf(block)] : block.type === 'try' ? [block.id] : examplesOf(block)));
			expect(ids, old).toContain(now.replace('#demo-', ''));
			expect(ids, old).not.toContain(old.replace(/^#(demo-)?/, ''));
		}
	});

	it('gather the states of one screen in a single example, with their pills in this order, and draw none of them apart', () => {
		const blocks = pages.flatMap(({ name, docs }) => docs.sections.flatMap((section) => section.blocks.map((block) => ({ name, block }))));
		const gathered = blocks.flatMap(({ name, block }) => (block.type === 'states' ? [[`${name}/${block.id}`, block.states.map((one) => one.name)]] : []));
		expect(Object.fromEntries(gathered)).toEqual({
			'buttons/bottom-action-fade': ['Al desplazar', 'Al final'],
			'command-palette/palette-states': ['Sin escribir', 'Al escribir', 'Sin resultados'],
			'dialog/dialog-states': ['Apiladas', 'Una respuesta', 'Con error'],
			'menus-and-dialogs/menu-states': ['Una apagada', 'Hacia arriba', 'Junto al margen'],
			'navigation/summary-bar-states': ['Normal', 'Apagada', 'Cifras grandes', 'En computadora'],
			'page-dots/position-dots-states': ['Primera', 'Última'],
			'sheets/sheet-states': ['Media', 'Completa', 'Sección', 'Guardando', 'Rechazada'],
			'sheets/delete-states': ['Se puede', 'Pregunta', 'No se puede'],
			'toast/tones': ['Listo', 'Info', 'Atención', 'Error']
		});
		// Nor does a section draw the same example twice
		for (const { name, docs } of pages) for (const section of docs.sections) {
			const drawn = section.blocks.flatMap(examplesOf).map((id) => sources[`./manual/docs/${name}/${id}.svelte`]);
			expect(new Set(drawn).size, `${name}#${section.id}`).toBe(drawn.length);
		}
	});

	it('draw their piece open when all they have is the button that opens it', () => {
		const opened = pages.flatMap(({ name, docs }) =>
			docs.sections.flatMap((section) => section.blocks).flatMap((block) =>
				block.type !== 'demo' && block.type !== 'states' ? [] : examplesOf(block).flatMap((id) => {
					const markup = sources[`./manual/docs/${name}/${id}.svelte`].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
					return /<Menu\b|<(Sheet|Dialog|CommandPalette)\b[^>]*bind:open/.test(markup) ? [{ at: `${name}/${id}`, drawn: block.drawn !== undefined }] : [];
				})
			)
		);
		expect(opened.length).toBeGreaterThan(15);
		// These show something of their own, with a menu or a question in it: a list with its bar, a header, a card, or what is removed from a list
		expect(opened.filter((one) => !one.drawn).map((one) => one.at).sort()).toEqual(['action-bar/ask-before-deleting', 'app-bar/your-own-buttons', 'lists/removed-place', 'menus-and-dialogs/in-a-list', 'side-panel/ask-over-the-panel', 'surfaces/card-with-actions', 'surfaces/one-next-step']);
	});
});

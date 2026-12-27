// What leaves Telar in v0.16.0 says so where the manual shows it, and nowhere else
import { describe, expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';

const pages = import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' });

const told = Object.entries(pages)
	.filter(([, docs]) => docs)
	.flatMap(([file, docs]) =>
		docs.sections.flatMap((section) =>
			section.blocks.flatMap((block) => (block.type === 'text' && block.text.includes('v0.16.0') ? [[file.slice('./manual/docs/'.length, -'.ts'.length), section.id, block.text]] : []))
		)
	);

describe('the manual says what leaves in v0.16.0', () => {
	it('in the section that shows each piece, with what replaces it', () => {
		expect(told.sort(([a], [b]) => a.localeCompare(b))).toEqual([
			['sheets', 'sheet', "La hoja es del teléfono: en tableta y computadora la tarea va en un <code>Dialog</code>. La forma centrada que toma <code>Sheet</code> en una ventana ancha se quita en la v0.16.0. Mientras tanto funciona igual."],
			['sheets', 'sheet', "Sin <code>header</code>, Telar dibuja una cabecera con cerrar a la izquierda y el título al centro. El check a la derecha (<code>doneLabel</code>), <code>headAction</code>, <code>subtitle</code> y la pregunta de <code>dirty</code> se quitan en la v0.16.0. Mientras tanto funcionan igual."],
			['side-panel', 'side-panel', "El panel lateral es de la computadora: en tableta el detalle va en un <code>Dialog</code> y en el teléfono, en una <code>Sheet</code>. Las otras dos formas de <code>SidePanel</code>, la hoja en una ventana angosta y el diálogo centrado, se quitan en la v0.16.0. Mientras tanto funcionan igual."],
		]);
	});

	it('and the examples of the actions of a page head put the buttons of the product in HeadPill', () => {
		const sources = import.meta.glob<string>('./manual/docs/navigation/header-{pill,open,long}.svelte', { eager: true, query: '?raw', import: 'default' });
		expect(Object.keys(sources)).toHaveLength(3);
		for (const [file, source] of Object.entries(sources)) {
			expect(source, file).toMatch(/<HeadPill label="[^"]+">\s*<button/);
			expect(source, file).not.toContain('t-headpill');
		}
	});
});

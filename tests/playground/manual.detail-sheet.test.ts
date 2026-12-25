import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/detail-sheet';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/detail-sheet/${id}.svelte`, import.meta.url)), 'utf8');
/** The place of an example: from its block to the items that follow it. */
const place = (code: string) => code.match(/<div class="t-place">[\s\S]*?(?=<div class="t-items">)/)?.[0] ?? '';

describe('the Detail sheet page of the manual shows the place of Telar', () => {
	it('draws the place in a detail sheet with its decisions, with two buttons and with one', () => {
		const two = example('1-medium');
		const one = example('6-one-action');
		for (const id of docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []))))
			expect(example(id), id).not.toMatch(/det-place/);
		for (const code of [two, one]) {
			expect(place(code)).toMatch(/<div class="t-place-text">\s*<span>[^<]+<\/span>\s*<small>[^<]+<\/small>\s*<small>[^<]+<\/small>\s*<\/div>/);
			expect(place(code)).not.toMatch(/<div class="t-place-text">(?:(?!<\/div>)[\s\S])*<a /);
			expect(code).toMatch(/<div class="t-decide">\s*<button class="t-btn t-btn--(secondary|primary)/);
		}
		expect(place(two).match(/class="t-btn t-btn--text t-btn--small"/g)).toHaveLength(2);
		expect(place(two)).toMatch(/Llamar[\s\S]*Ver ubicación/);
		expect(place(one).match(/class="t-btn t-btn--text t-btn--small"/g)).toHaveLength(1);
		expect(place(one)).toMatch(/Ver ubicación/);
	});

	it('says in its rules how the place is read and why its actions are tertiary', () => {
		expect(docs.rules.join('\n')).toMatch(/El lugar se lee como información, en pequeño y sin enlaces: dirección, referencia y número/);
		expect(docs.rules.join('\n')).toMatch(/Llamar y Ver ubicación van debajo como un par de terciarias del mismo ancho, porque la hoja ya tiene su primaria y su secundaria en sus decisiones/);
	});
});

describe('the Detail sheet page of the manual shows the status in the head and the space of the sheet', () => {
	// The sheet of the options of a card is not a detail: it has the actions of the element and nothing of it
	const sheets = docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []))).filter((id) => id !== '7-options-from-the-card' && /<div class="t-sheet[ "]/.test(example(id)));

	it('draws every detail sheet with its space, and its status in the head, never loose in the body', () => {
		expect(sheets.length).toBeGreaterThanOrEqual(4);
		for (const id of sheets) {
			const code = example(id);
			expect(code, id).toMatch(/<div class="t-sheet t-sheet--detail">/);
			expect(code.split(/<div class="body[ "]/)[1], id).not.toMatch(/class="t-badge/);
		}
		for (const id of ['1-medium', '2-long', '3-busy', '4-confirm-reject'])
			expect(example(id), id).toMatch(/<h4>[^<]+<\/h4>\s*<span class="t-sheet-sub"><span class="t-badge t-badge--warning t-badge--plain"><svg[\s\S]*?<\/svg>Quedan 12 min<\/span><span class="t-sheet-sub-sep"><\/span><span>[^<]+<\/span><\/span>/);
	});

	it('says in its rules where the status goes and how much space frames the content', () => {
		expect(docs.rules.join('\n')).toMatch(/El estado va en la cabeza, bajo el título: primero en la línea de detalle y centrado con ella, con su símbolo y su nombre, en su tono y sin relleno. Nunca suelto arriba del contenido ni encima de las decisiones/);
		expect(docs.rules.join('\n')).toMatch(/24 bajo la cabeza, 16 entre bloques y 24 antes de las decisiones \(t-sheet--detail\): nunca más aire abajo que arriba/);
	});
});

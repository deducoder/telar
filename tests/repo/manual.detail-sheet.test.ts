import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/detail-sheet';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/detail-sheet/${id}.svelte`, import.meta.url)), 'utf8');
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

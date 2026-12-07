import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/photo-cards';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/photo-cards/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'position-dots');

describe('the Photo cards page of the manual shows the position dots', () => {
	it('has a section after the featured row with the row on its first and on its last card', () => {
		expect(section).toBeDefined();
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('position-dots')).toBe(ids.indexOf('featured-row') + 1);
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['position-dots-first', 'position-dots-last']);
		for (const id of demos) {
			expect(example(id), id).toMatch(/<CardRow label="[^"]+" full>/);
			expect(example(id), id).toMatch(/<PageDots count=\{3\}/);
		}
	});

	it('says when the dots are used and how the current one looks', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/Solo en una fila que se desliza de una en una a todo el ancho/);
		expect(text).toMatch(/la fila de destacados, donde asoma la siguiente, no los lleva/);
		expect(docs.rules.join('\n')).toMatch(/Nunca el punto actual del mismo tamaño, solo más oscuro: depende solo del color y casi no se nota el movimiento/);
	});
});

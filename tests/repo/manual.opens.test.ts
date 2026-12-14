import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/selection';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/selection/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'fields-that-open');

describe('the Selection page of the manual shows the fields that open', () => {
	it('has a section after the choice row with an option and a switch, each with its fields', () => {
		expect(section).toBeDefined();
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('fields-that-open')).toBe(ids.indexOf('with-a-second-line') + 1);
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['fields-that-open-option', 'fields-that-open-switch']);
		expect(example('fields-that-open-option')).toMatch(/class="t-opens"[\s\S]*class="t-choice"[\s\S]*class="t-opens-fields"/);
		expect(example('fields-that-open-switch')).toMatch(/class="t-opens"[\s\S]*class="t-line"[\s\S]*class="t-switch"[\s\S]*class="t-opens-fields"/);
	});

	it('says the rule', () => {
		const rules = section!.blocks.flatMap((block) => (block.type === 'rules' ? block.items : []));
		for (const rule of [
			'Lo que abre campos va en su propia tarjeta, y sus campos viven dentro de ella.',
			'Los interruptores que solo se encienden o apagan pueden compartir grupo.',
			'Nunca dos bordes del acento uno dentro de otro.',
			'Nunca los campos debajo de toda la lista de opciones: no se sabe cuál opción los pidió.',
			'Nunca un interruptor con campos dentro del grupo de otros interruptores.'
		])
			expect(rules).toContain(rule);
	});
});

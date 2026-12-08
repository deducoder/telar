import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/selection';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/selection/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'segmented-in-a-form');

describe('the Selection page of the manual shows the segmented control in a form', () => {
	it('has a subsection after the common choices with two and three options in a form', () => {
		expect(section).toBeDefined();
		expect(section!.level).toBe(3);
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('segmented-in-a-form')).toBe(ids.indexOf('common-choices') + 1);
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['segmented-in-a-form']);
		const code = example('segmented-in-a-form');
		expect(code).toMatch(/<form/);
		expect(code.match(/<OptionGroup[^>]*name="[^"]+"/g)).toHaveLength(2);
	});

	it('says how it is used with the keyboard and when to use rows instead', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : block.type === 'rules' ? block.items : [])).join('\n');
		expect(text).toMatch(/flechas/);
		expect(text).toMatch(/sin JavaScript/);
		expect(text).toMatch(/en filas/);
		for (const rule of ['El segmentado es un control: muestra solo lo que se puede elegir.', 'Si una opción necesita explicar por qué no se puede, va en filas y no en un segmentado.', 'Si la opción elegida deja de estar disponible, el producto elige otra antes de dibujar.', 'Nunca un segmento deshabilitado a la mitad.']) expect(text).toContain(rule);
	});
});

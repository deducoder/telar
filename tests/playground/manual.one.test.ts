import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/selection';

const example = (id: string) => fileURLToPath(new URL(`./manual/docs/selection/${id}.svelte`, import.meta.url));
const section = docs.sections.find((one) => one.id === 'one-in-a-group');

describe('the Selection page of the manual shows how to choose one option of a list in a form that saves (TELAR-467)', () => {
	it('answers the need with Choice, rows of one group with the circle on the right', () => {
		const rows = docs.which!.rows;
		expect(rows.find((row) => row[0] === 'Elegir una opción de una lista en un formulario que se guarda')?.[1]).toBe('Choice: filas de un grupo con el círculo a la derecha');
	});

	it('shows OneChoice in a demo of its own, right after several in a group, with an option with a second line and one that cannot be chosen with its reason', () => {
		expect(section).toBeDefined();
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('one-in-a-group')).toBe(ids.indexOf('several-in-a-group') + 1);
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/<code>OneChoice<\/code> se quita en la v0\.16\.0: usa <code>Choice<\/code>/);
		expect(text).toMatch(/filas de un grupo/);
		expect(text).toMatch(/círculo a la derecha/);
		expect(text).toMatch(/misma forma que una fila de varias/);
		expect(section!.blocks.flatMap((block) => (block.type === 'demo' ? [[block.id, block.piece]] : []))).toEqual([['one-in-a-group', 'OneChoice']]);
		const code = readFileSync(example('one-in-a-group'), 'utf8');
		expect(code).toMatch(/import OneChoice from '[./]+components\/OneChoice\/OneChoice\.svelte'/);
		expect(code).toMatch(/detail: '[^']+'/);
		expect(code).toMatch(/disabled: true, detail: '[^']+'/);
	});
});

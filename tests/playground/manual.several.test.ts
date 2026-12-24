import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/selection';

const example = (id: string) => fileURLToPath(new URL(`./manual/docs/selection/${id}.svelte`, import.meta.url));
const section = docs.sections.find((one) => one.id === 'several-in-a-group');

describe('the Selection page of the manual shows how to choose several options in a form that saves', () => {
	it('answers the need with Choice with multiple, rows of one group with the check on the right, also in its section of more than six', () => {
		const rows = docs.which!.rows;
		expect(rows.find((row) => row[0] === 'Elegir varias opciones en un formulario que se guarda')?.[1]).toBe('Choice con multiple: filas de un grupo con el cuadro a la derecha');
		expect(rows.find((row) => row[0] === 'Elegir varias de más de seis en un formulario')?.[1]).toMatch(/abre su sección con las mismas filas/);
		expect(rows.flat().join(' ')).not.toMatch(/Choice row · several|choice rows · several/);
	});

	it('shows MultiChoice in a demo of its own, with an option with a second line and one that cannot be chosen with its reason', () => {
		expect(section).toBeDefined();
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/<code>MultiChoice<\/code> se quita en la v0\.16\.0: usa <code>Choice<\/code> con <code>multiple<\/code>/);
		expect(text).toMatch(/filas de un grupo/);
		expect(text).toMatch(/cuadro a la derecha/);
		expect(section!.blocks.flatMap((block) => (block.type === 'demo' ? [[block.id, block.piece]] : []))).toEqual([['several-in-a-group', 'MultiChoice']]);
		const code = readFileSync(example('several-in-a-group'), 'utf8');
		expect(code).toMatch(/import MultiChoice from '[./]+components\/MultiChoice\/MultiChoice\.svelte'/);
		expect(code).toMatch(/detail: '[^']+'/);
		expect(code).toMatch(/disabled: true, detail: '[^']+'/);
	});

	it('leaves the loose choice row for one option only', () => {
		const code = readFileSync(example('choice-row'), 'utf8');
		expect(code).not.toMatch(/t-check/);
	});
});

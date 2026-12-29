import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { examplesOf, textsOf } from './drawn';
import { fresh, propsOf } from './manual/attempt';
import { docs } from './manual/docs/inputs';
import { attempt } from './manual/docs/inputs/try-editable-list';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/inputs/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'editable-list');

describe('the Inputs page of the manual shows the editable list in a form', () => {
	/** What the example to try draws with these controls. */
	const now = (pick: string, on: string[] = []) => {
		const start = fresh(attempt);
		return propsOf(attempt, { pick: { ...start.pick, Filas: pick }, on: { ...start.on, ...Object.fromEntries(on.map((name) => [name, true])) } });
	};

	it('draws it with headers, with an error and without rows, inside a form', () => {
		expect(section).toBeDefined();
		expect(section!.blocks.flatMap((block) => (block.type === 'try' ? [block.id] : examplesOf(block)))).toEqual(['try-editable-list', 'editable-list-second-language']);
		expect(example('try-editable-list')).toMatch(/<form[^>]*>[\s\S]*<EditableList [^\n]*bind:rows/);
		const full = now('Tres', ['Con monto', 'Va en un formulario']);
		expect(full).toMatchObject({ headers: true, names: { name: 'tamano', amount: 'precio' } });
		expect(full.rows).toHaveLength(3);
		const wrong = now('Tres', ['Con monto', 'Una con error']);
		expect(wrong.rows[1].error).toEqual({ field: 'amount', text: 'el precio no es un número' });
		expect(wrong.errorLine(2, wrong.rows[1].error.text)).toBe('Fila 2: el precio no es un número');
		expect(now('Ninguna')).toMatchObject({ headers: true, rows: [] });
	});

	it('draws a list with its second language, which follows the rows of the main one inside the same form', () => {
		const code = example('editable-list-second-language');
		expect(code).toMatch(/<form/);
		expect(code).toMatch(/<EditableList[\s\S]*bind:rows/);
		expect(code).toMatch(/\{#each rows as row, at \(row\.id\)\}\s*<Field [^\n]*name="tamano_en"[^\n]*bind:value=\{\(\) => values\[row\.id\]/);
	});

	it('says what the list sends and the rule of a list without rows', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'rules' ? block.items : textsOf(block))).join('\n');
		expect(text).toMatch(/sin JavaScript/);
		expect(text).toContain('segundo idioma van en sus propios campos (<code>Field</code>)');
		expect(text).toContain('Nunca solo encabezados sobre nada, ni solo el botón de agregar, cuando no hay filas.');
	});
});

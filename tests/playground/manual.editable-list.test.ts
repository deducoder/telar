import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { examplesOf, textsOf } from './drawn';
import { docs } from './manual/docs/inputs';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/inputs/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'editable-list');

describe('the Inputs page of the manual shows the editable list in a form', () => {
	it('draws it with headers, with an error and without rows, each inside a form', () => {
		expect(section).toBeDefined();
		const demos = section!.blocks.flatMap(examplesOf);
		expect(demos).toEqual(['editable-list', 'editable-list-error', 'editable-list-empty', 'editable-list-second-language']);
		for (const id of demos.slice(0, 3)) {
			const code = example(id);
			expect(code, id).toMatch(/<form/);
			expect(code, id).toMatch(/<EditableList[\s\S]*headers[\s\S]*names=\{/);
		}
		expect(example('editable-list-error')).toMatch(/error: \{ field: '(name|amount)'/);
		expect(example('editable-list-error')).toMatch(/errorLine=/);
		expect(example("editable-list-empty")).toMatch(/let rows = \$state(<[^>]+>)?\(\[\]\)/);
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

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const example = (path: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/${path}.svelte`, import.meta.url)), 'utf8');

describe('the buttons of the manual whose place already names what they act on', () => {
	it('say only the action at the end of a sheet that edits a section, and give screen readers the whole name', () => {
		for (const path of ['sheets/delete', 'sheets/delete-disabled']) {
			const code = example(path);
			expect(code, path).toMatch(/title="Editar sección"/);
			expect(code, path).toMatch(/<Button block variant="text" danger aria-label="Eliminar sección"[^>]*>Eliminar<\/Button>/);
		}
		expect(example('sheets/delete-confirm')).toMatch(/<h4>Editar sección<\/h4>[\s\S]*aria-label="Eliminar sección">Eliminar<\/button>/);
	});

	it('say only the action under a list of sizes, and give screen readers the whole name', () => {
		for (const path of ['inputs/editable-list', 'inputs/editable-list-error', 'inputs/editable-list-empty', 'inputs/editable-list-second-language']) {
			const code = example(path);
			expect(code, path).toMatch(/addLabel="Agregar"\s+addName="Agregar tamaño"/);
		}
	});

	it('say only the action in the empty page of the elements, and give screen readers the whole name', () => {
		expect(example('feedback/empty-tab-screen')).toMatch(/<h1>Elementos<\/h1>[\s\S]*aria-label="Agregar elemento">Agregar<\/button>/);
	});
});

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/selection';

const example = (id: string) => fileURLToPath(new URL(`./manual/docs/selection/${id}.svelte`, import.meta.url));

describe('the Selection page of the manual shows how to choose one or several options in a form that saves', () => {
	it('answers the need with Choice with multiple, rows of one group with the check on the right, also in its section of more than six', () => {
		const rows = docs.which!.rows;
		expect(rows.find((row) => row[0] === 'Elegir varias opciones en un formulario que se guarda')?.[1]).toBe('Choice con multiple: filas de un grupo con el cuadro a la derecha');
		expect(rows.find((row) => row[0] === 'Elegir varias de más de seis en un formulario')?.[1]).toMatch(/abre su sección con las mismas filas/);
		expect(rows.flat().join(' ')).not.toMatch(/Choice row · several|choice rows · several/);
	});

	it('answers with Choice too when only one option is chosen, with the circle on the right', () => {
		expect(docs.which!.rows.find((row) => row[0] === 'Elegir una opción de una lista en un formulario que se guarda')?.[1]).toBe('Choice: filas de un grupo con el círculo a la derecha');
	});

	it('leaves the loose choice row for one option only', () => {
		const code = readFileSync(example('choice-row'), 'utf8');
		expect(code).not.toMatch(/t-check/);
	});
});

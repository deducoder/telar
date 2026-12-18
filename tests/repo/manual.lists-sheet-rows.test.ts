import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/lists';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/lists/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'rows-that-open-another-sheet');

describe('the Lists page of the manual shows the data rows that open another sheet', () => {
	it('has a section after the description list with rows with a value, with a status and of two lines', () => {
		expect(section).toBeDefined();
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('rows-that-open-another-sheet')).toBe(ids.indexOf('description-list-and-link-rows') + 1);
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['rows-that-open-another-sheet']);
		const code = example('rows-that-open-another-sheet');
		expect(code).toMatch(/<button type="button" class="t-dl-row">[^<]+<span class="v">/);
		expect(code).toMatch(/<Badge status="[a-z]+" label="[^"]+" plain \/>/);
		expect(code).toMatch(/class="t-dl-row t-dl-row--2"><span><b>[^<]+<\/b><small>[^<]+<\/small><\/span><svg/);
		expect(code).not.toMatch(/t-ico--20/);
		expect(code).not.toMatch(/>Editar</);
	});

	it('says how the arrow, the value and the status go, and never Editar as a value', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/La flecha mide siempre 20/);
		expect(text).toMatch(/el estado va con su símbolo y su nombre antes de la flecha/);
		expect(text).toMatch(/de dos renglones lleva solo la flecha/);
		expect(docs.rules.join('\n')).toMatch(/Nunca «Editar» como valor de una fila: la flecha ya dice que se abre/);
	});
});

describe('the Lists page of the manual shows the rows of a description list that are only read (TELAR-470)', () => {
	it('shows a two-line row and a one-line row in a description list and says what each one does', () => {
		const list = docs.sections.find((one) => one.id === 'description-list-and-link-rows')!;
		const text = list.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/la de dos líneas \(<code>t-dl-2<\/code>\) lleva el detalle bajo el nombre y un dato breve al final, en el color de texto secundario/);
		expect(text).toMatch(/la de una línea \(<code>t-dl-1<\/code>\) deja el nombre completo y corta su valor con puntos suspensivos/);
		const code = example('description-list-and-link-rows');
		expect(code).toMatch(/<div class="t-dl-2">\s*<dt>[^<]+<small>[^<]+<\/small><\/dt>\s*<dd>[^<]+<\/dd>/);
		expect(code).toMatch(/<div class="t-dl-1">\s*<dt>[^<]+<\/dt>\s*<dd>[^<]+<\/dd>/);
	});
});

describe('the Row section of the manual shows the row that opens with a link and its second line cut (TELAR-476)', () => {
	it('shows a row that opens with a link, with its arrow, whose description is cut before its price', () => {
		const row = docs.sections.find((one) => one.id === 'row')!;
		const text = row.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/puede hacerlo con un enlace \(<code>a\.t-row-open<\/code>\), que funciona sin scripts y se ve y responde igual que la que abre con un botón/);
		expect(text).toMatch(/la descripción va en <code>t-row-cut<\/code>: termina en puntos suspensivos y el precio se ve completo/);
		expect(row.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toContain('row-open-link');
		expect(example('row-open-link')).toMatch(/<a class="t-row-open" href="[^"]+">[^<]+<small><span class="t-row-cut">[^<]+<\/span><span>\$[^<]+<\/span><\/small><\/a>\s*<svg class="t-ico"/);
	});
});

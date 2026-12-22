import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/selection';
import { docs as lists } from './manual/docs/lists';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const example = (id: string) => read(`./manual/docs/selection/${id}.svelte`);
const section = docs.sections.find((one) => one.id === 'fields-that-open');
const rulesOf = (one: typeof section) => one!.blocks.flatMap((block) => (block.type === 'rules' ? block.items : []));
const textOf = (one: typeof section) => one!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join(' ');

describe('the Selection page of the manual shows the fields that open', () => {
	it('has a section after the choice row with an option and a checkbox, each with its fields in its card', () => {
		expect(section).toBeDefined();
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('fields-that-open')).toBe(ids.indexOf('with-a-second-line') + 1);
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['fields-that-open-option', 'fields-that-open-check', 'switch-with-fields']);
		expect(example('fields-that-open-option')).toMatch(/class="t-opens"[\s\S]*class="t-choice"[\s\S]*class="t-opens-fields"/);
		expect(example('fields-that-open-check')).toMatch(/class="t-opens"[\s\S]*class="t-choice"[\s\S]*class="t-check"[\s\S]*class="t-opens-fields"/);
	});

	it('shows no switch inside the card that opens fields: a switch goes in its group, with its fields loose under it', () => {
		for (const id of ['fields-that-open-option', 'fields-that-open-check']) expect(example(id)).not.toContain('t-switch');
		const demo = example('switch-with-fields');
		expect(demo).not.toContain('t-opens');
		expect(demo).toMatch(/class="t-group"[\s\S]*class="t-line"[\s\S]*class="t-switch"[\s\S]*<\/div>\s*<div class="t-field"/);
		expect(textOf(section)).not.toMatch(/o un interruptor pide/);
		// The switch card was removed in v0.14.0: the page says so, and the rule of the group with its loose fields stays
		expect(textOf(section)).toMatch(/<code>\.t-opens&gt;\.t-line<\/code>\) se quitó en v0\.14\.0/);
		expect(textOf(section)).not.toMatch(/se quita en v0\.13\.0/);
		expect(textOf(section)).toMatch(/va en su propio grupo y sus campos van sueltos debajo/);
	});

	it('says the rule', () => {
		const rules = rulesOf(section);
		for (const rule of [
			'Lo que abre campos va en su propia tarjeta, y sus campos viven dentro de ella.',
			'Los interruptores que solo se encienden o apagan pueden compartir grupo.',
			'Nunca dos bordes del acento uno dentro de otro.',
			'Nunca los campos debajo de toda la lista de opciones: no se sabe cuál opción los pidió.',
			'Un interruptor aplica al tocarlo, siempre: nunca va en la tarjeta que abre campos, que espera al check.',
			'Cuando un interruptor tiene campos, va en su propio grupo y sus campos van sueltos debajo; el check de la hoja guarda solo los campos.'
		])
			expect(rules).toContain(rule);
		expect(rules).not.toContain('Nunca un interruptor con campos dentro del grupo de otros interruptores.');
	});

	it('says the same in Lists: the field of a switch goes loose under the group of the switch', () => {
		const all = lists.sections.flatMap((one) => rulesOf(one as typeof section));
		expect(all).toContain('Cuando un switch muestra un campo, el campo va suelto debajo del grupo del switch.');
	});
});

describe('the Lists page of the manual says how to list what turns on and has a detail', () => {
	const one = lists.sections.find((each) => each.id === 'what-turns-on-and-has-a-detail') as typeof section;

	it('has its section after the rows that open another sheet', () => {
		expect(one).toBeDefined();
		const ids = lists.sections.map((each) => each.id);
		expect(ids.indexOf('what-turns-on-and-has-a-detail')).toBe(ids.indexOf('rows-that-open-another-sheet') + 1);
	});

	it('says the rules: rows with an arrow, the active ones first, the switch at the top of the detail and the three dots for general options only', () => {
		const rules = rulesOf(one);
		for (const rule of [
			'Cada cosa es una fila con flecha que abre su detalle; la lista no lleva interruptores.',
			'Las activas van arriba y las inactivas abajo, cada grupo con su título; un grupo vacío no se dibuja.',
			'En el detalle, el interruptor va hasta arriba, en su grupo, y aplica al tocarlo.',
			'Sus campos van sueltos debajo y se guardan con el check; sin campos, el detalle no lleva check.',
			'El menú de tres puntos de una fila es solo para opciones generales, nunca para encender o apagar.'
		])
			expect(rules).toContain(rule);
	});
});

describe('the changelog deprecates the switch in a card that opens fields', () => {
	it('says what replaces it and when it is removed', () => {
		// The version that deprecated it, wherever later versions put it in the file
		const version = read('../../CHANGELOG.md').split('\n## ').find((one) => one.startsWith('v0.12.0\n'))!;
		const deprecated = version.slice(version.indexOf('### Deprecated'));
		expect(deprecated).toMatch(/`\.t-opens>\.t-line`[^\n]*v0\.13\.0/);
	});
});

describe('the changelog removes the switch in a card that opens fields', () => {
	it('lists it under Breaking of the version in development, with what replaces it', () => {
		// The section in development, or the one the bump of the release renamed: the version that removed it
		const version = read('../../CHANGELOG.md').split('\n## ').find((one) => /^(Unreleased|v0\.14\.0)\n/.test(one))!;
		expect(version).toBeDefined();
		const breaking = version.slice(version.indexOf('### Breaking'), version.indexOf('### Deprecated'));
		const item = breaking.slice(breaking.indexOf('- `.t-opens>.t-line`'));
		expect(item.startsWith('- `.t-opens>.t-line`')).toBe(true);
		expect(item).toMatch(/Antes:[\s\S]*Después:[\s\S]*`t-group`[\s\S]*`t-field`[\s\S]*Revisa:/);
	});
});

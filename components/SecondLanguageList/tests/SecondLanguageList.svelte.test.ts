// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import SecondLanguageList from '../SecondLanguageList.svelte';

let cmp: ReturnType<typeof mount> | undefined;

afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

const source = [
	{ id: 'a', name: 'Chico' },
	{ id: 'b', name: 'Mediano' },
	{ id: 'c', name: 'Grande' }
];

function render(props: Record<string, unknown> = {}) {
	cmp = mount(SecondLanguageList, { target: document.body, props: { source, values: {}, label: 'Nombre en inglés', ...props } as never });
	flushSync();
}

const fields = () => [...document.querySelectorAll<HTMLInputElement>('.t-rep > .t-rep-row > input.t-input')];

describe('a list in a second language', () => {
	it('has one name field for each row of the main list, in its order, each with the label of the language', () => {
		render();
		expect(fields()).toHaveLength(3);
		expect(fields().map((field) => field.getAttribute('aria-label'))).toEqual(['Nombre en inglés', 'Nombre en inglés', 'Nombre en inglés']);
	});

	it('shows the name of the main list as the example of an empty field', () => {
		render();
		expect(fields().map((field) => field.placeholder)).toEqual(['Chico', 'Mediano', 'Grande']);
		expect(fields().map((field) => field.value)).toEqual(['', '', '']);
	});

	it('has no add, remove or move: the main list decides the rows', () => {
		render();
		expect(document.querySelectorAll('button, .t-grip, .t-add')).toHaveLength(0);
	});
});

describe('a list in a second language next to its main list', () => {
	const type = (field: HTMLInputElement, text: string) => {
		field.value = text;
		field.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
	};

	it('follows the rows that are added, removed and moved in the main list, and keeps what was written in each row', async () => {
		const { default: EditableList } = await import('../../EditableList/EditableList.svelte');
		const state = $state({ rows: source.map((row) => ({ ...row })), values: {} as Record<string, string> });
		const main = document.createElement('div');
		const second = document.createElement('div');
		document.body.append(main, second);
		const texts = { nameLabel: 'Nombre', moveLabel: 'Mover', removeLabel: 'Quitar', addLabel: 'Agregar', help: '', announce: () => '' };
		const one = mount(EditableList, {
			target: main,
			props: {
				...texts,
				get rows() {
					return state.rows;
				},
				set rows(rows) {
					state.rows = rows;
				}
			} as never
		});
		cmp = mount(SecondLanguageList, {
			target: second,
			props: {
				label: 'Nombre en inglés',
				get source() {
					return state.rows;
				},
				get values() {
					return state.values;
				},
				set values(values) {
					state.values = values;
				}
			} as never
		});
		flushSync();
		const translated = () => [...second.querySelectorAll<HTMLInputElement>('input.t-input')];
		const shown = () => translated().map((field) => `${field.placeholder}:${field.value}`);

		type(translated()[0], 'Small');
		type(translated()[2], 'Large');
		expect(state.values).toEqual({ a: 'Small', c: 'Large' });

		main.querySelector<HTMLButtonElement>('.t-add > .t-btn')!.click();
		flushSync();
		expect(shown()).toEqual(['Chico:Small', 'Mediano:', 'Grande:Large', ':']);

		main.querySelectorAll<HTMLButtonElement>('.t-rep-row > .t-iconbtn')[1].click();
		flushSync();
		expect(shown()).toEqual(['Chico:Small', 'Grande:Large', ':']);

		state.rows = [state.rows[1], state.rows[0], state.rows[2]];
		flushSync();
		expect(shown()).toEqual(['Grande:Large', 'Chico:Small', ':']);
		unmount(one);
	});

	it('shows what is already written for each row', () => {
		render({ values: { b: 'Medium' } });
		expect(fields().map((field) => field.value)).toEqual(['', 'Medium', '']);
	});
});

describe('a row of a list in a second language with an error', () => {
	it('marks its field in red and says which row and why in a line under it', () => {
		render({ errors: { b: 'falta el nombre' }, errorLine: (position: number, text: string) => `Fila ${position}: ${text}` });
		const field = fields()[1];
		expect(field.classList.contains('is-error')).toBe(true);
		expect(field.getAttribute('aria-invalid')).toBe('true');
		const line = document.getElementById(field.getAttribute('aria-describedby')!)!;
		expect(line.classList.contains('t-help--error')).toBe(true);
		expect(line.textContent).toBe('Fila 2: falta el nombre');
		expect(fields().filter((one) => one.classList.contains('is-error'))).toHaveLength(1);
	});

	it('says only why without errorLine', () => {
		render({ errors: { a: 'falta el nombre' } });
		expect(document.querySelector('.t-help--error')!.textContent).toBe('falta el nombre');
	});
});

describe('SecondLanguageList, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		forgetDeprecations();
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		warn.mockRestore();
		mode.development = true;
	});

	it('warns once in development that it is removed in v0.16.0, and works the same', () => {
		render();
		unmount(cmp!);
		document.body.innerHTML = '';
		render();
		expect(warn.mock.calls).toEqual([['SecondLanguageList: `SecondLanguageList` is deprecated, use `Field`; it is removed in v0.16.0.']]);
		expect(fields()).toHaveLength(3);
	});

	it('does not warn in production', () => {
		mode.development = false;
		render();
		expect(warn).not.toHaveBeenCalled();
	});
});

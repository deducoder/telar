// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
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

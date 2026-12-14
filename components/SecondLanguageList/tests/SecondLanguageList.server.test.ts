import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import SecondLanguageList from '../SecondLanguageList.svelte';

describe('SecondLanguageList rendered on the server', () => {
	it('draws each field with its name and what is written, so a form sends the names without JavaScript', () => {
		const source = [
			{ id: 'a', name: 'Chico' },
			{ id: 'b', name: 'Mediano' },
			{ id: 'c', name: 'Grande' }
		];
		const body = render(SecondLanguageList, { props: { source, values: { a: 'Small', c: 'Large' }, label: 'Nombre en inglés', name: 'tamano_en' } }).body;
		const inputs = [...body.matchAll(/<input[^>]*>/g)].map((one) => one[0]);
		expect(inputs.map((one) => one.match(/name="([^"]*)"/)?.[1])).toEqual(['tamano_en', 'tamano_en', 'tamano_en']);
		expect(inputs.map((one) => one.match(/value="([^"]*)"/)?.[1] ?? '')).toEqual(['Small', '', 'Large']);
	});
});

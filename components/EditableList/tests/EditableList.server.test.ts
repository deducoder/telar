import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import EditableList from '../EditableList.svelte';

const base = { nameLabel: 'Nombre', amountLabel: 'Precio', moveLabel: 'Mover', removeLabel: 'Quitar', addLabel: 'Agregar', help: 'Hasta 12.', announce: () => '' };

describe('EditableList rendered on the server', () => {
	it('draws each field with its name and its value, so a form sends the rows without JavaScript', () => {
		const rows = [
			{ id: 'a', name: 'Chico', amount: '0' },
			{ id: 'b', name: 'Grande', amount: '20' }
		];
		const body = render(EditableList, { props: { ...base, rows, names: { name: 'opcion', amount: 'precio' } } }).body;
		const inputs = [...body.matchAll(/<input[^>]*>/g)].map((one) => one[0]);
		const field = (name: string) => inputs.filter((one) => one.includes(`name="${name}"`)).map((one) => one.match(/value="([^"]*)"/)?.[1]);
		expect(field('opcion')).toEqual(['Chico', 'Grande']);
		expect(field('precio')).toEqual(['0', '20']);
	});
});

describe('EditableList without rows rendered on the server', () => {
	it('draws one blank row ready to write, also without JavaScript', () => {
		const body = render(EditableList, { props: { ...base, rows: [], headers: true } }).body;
		expect(body.match(/class="t-rep-row"/g)).toHaveLength(1);
		expect(body).toContain('t-rep-head');
	});
});

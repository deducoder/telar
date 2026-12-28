// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Field from '../../Field/Field.svelte';
import Select from '../Select.svelte';

let mounted: Record<string, unknown>[] = [];

afterEach(() => {
	for (const one of mounted) unmount(one);
	mounted = [];
	document.body.innerHTML = '';
});

const methods = [
	{ value: 'cash', label: 'Efectivo' },
	{ value: 'card', label: 'Tarjeta' },
	{ value: 'transfer', label: 'Transferencia' }
];

/** A list as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, component: unknown = Select, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({ id: 'method', label: 'Forma de pago', value: null, ...(component === Select && { options: methods }), ...props });
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted.push(mount(component as never, { target, props: bound as never }));
	flushSync();
	return state;
}

const control = () => document.querySelector<HTMLSelectElement>('#method')!;
/** The options a person can reach: what the list says while nothing is chosen is not one of them. */
const reached = () => [...control().options].filter((one) => !one.hidden && !one.disabled).map((one) => one.textContent);
const shown = () => control().selectedOptions[0]?.textContent;
function choose(value: string) {
	control().value = value;
	control().dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();
}
function leave() {
	control().focus();
	control().blur();
	flushSync();
}

describe('Select', () => {
	it('chooses one option, and tells the product which one', () => {
		const heard: unknown[] = [];
		const state = draw({ onchange: (value: unknown) => heard.push(value) });
		expect([shown(), state.value]).toEqual(['Elige una', null]);
		choose('card');
		expect([shown(), state.value, heard]).toEqual(['Tarjeta', 'card', ['card']]);
	});

	it('shows the option the product puts', () => {
		const state = draw({ value: 'cash' });
		expect(shown()).toBe('Efectivo');
		state.value = 'transfer';
		flushSync();
		expect(shown()).toBe('Transferencia');
		state.value = null;
		flushSync();
		expect(shown()).toBe('Elige una');
	});

	it('cannot be left empty again once an option is chosen', () => {
		draw();
		expect(reached()).toEqual(['Efectivo', 'Tarjeta', 'Transferencia']);
		choose('card');
		expect(reached()).toEqual(['Efectivo', 'Tarjeta', 'Transferencia']);
		expect([...control().options].some((one) => one.value === '')).toBe(false);
	});

	it('can be left empty again when it is optional', () => {
		const state = draw({ optional: 'opcional', value: 'card', placeholder: 'Ninguna' });
		expect(reached()).toEqual(['Ninguna', 'Efectivo', 'Tarjeta', 'Transferencia']);
		choose('');
		expect([shown(), state.value]).toEqual(['Ninguna', null]);
	});

	it.each([
		['its name and its help', { help: 'Al recibir el pedido.' }],
		['that it is optional', { optional: 'opcional' }],
		['its error once it was sent', { error: 'Elige cómo vas a pagar.', submitted: true }],
		['nothing of its error before', { error: 'Elige cómo vas a pagar.' }],
		['what it is checking', { checking: 'Revisando…' }],
		['what the product found', { success: 'Se puede usar aquí.' }]
	])('says %s as Field does', (_, props) => {
		draw(props, Field);
		const seen = () => {
			const field = document.querySelector('.t-field')!;
			const at = field.querySelector('#method')!;
			const said = (at.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.outerHTML.replace(/ id="[^"]*"/g, '').replace(/<!--.*?-->/g, ''));
			return { name: field.querySelector('label')!.textContent, for: field.querySelector('label')!.htmlFor, said, invalid: at.getAttribute('aria-invalid'), classes: ['is-error', 'is-ok'].filter((one) => at.classList.contains(one)) };
		};
		const wanted = seen();
		unmount(mounted.pop()!);
		draw(props);
		expect(seen()).toEqual(wanted);
	});

	it('says its error after it is left, and stops saying it was right once another is chosen', () => {
		const state = draw({ error: 'Elige cómo vas a pagar.', success: undefined });
		leave();
		expect(document.querySelector('.t-help--error')?.textContent).toBe('Elige cómo vas a pagar.');
		state.error = undefined;
		state.success = 'Se puede usar aquí.';
		flushSync();
		expect(document.querySelector('.t-help--success')).not.toBeNull();
		choose('cash');
		expect(document.querySelector('.t-help--success')).toBeNull();
	});
});

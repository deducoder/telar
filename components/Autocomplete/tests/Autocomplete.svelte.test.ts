// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Autocomplete from '../Autocomplete.svelte';

let mounted: Record<string, unknown>[] = [];

afterEach(() => {
	for (const one of mounted) unmount(one);
	mounted = [];
	document.body.innerHTML = '';
});

const cities = ['Campeche', 'Ciudad de México', 'Comitán', 'Guadalajara', 'San Cristóbal de las Casas', 'San Juan Chamula', 'San Luis Potosí', 'San Miguel de Allende', 'Tuxtla Gutiérrez'].map((label) => ({ value: label.slice(0, 5).toLowerCase() + label.length, label }));
const valueOf = (label: string) => cities.find((one) => one.label === label)!.value;

/** A field that finds its options as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, component: unknown = Autocomplete, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({
		id: 'city',
		label: 'Ciudad',
		options: cities,
		value: null,
		...props
	});
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted.push(mount(component as never, { target, props: bound as never }));
	flushSync();
	return state;
}

const input = () => document.querySelector<HTMLInputElement>('#city')!;
const rows = () => [...document.querySelectorAll<HTMLElement>('.t-menu-wrap:not(.is-closed) [role="option"]')];
const names = () => rows().map((one) => one.textContent);
const isOpen = () => !!document.querySelector('.t-menu-wrap:not(.is-closed)');
const marks = () => rows().map((one) => one.querySelector('mark')?.textContent);

function press() {
	input().focus();
	input().click();
	flushSync();
}
function type(text: string) {
	input().focus();
	input().value = text;
	input().dispatchEvent(new InputEvent('input', { bubbles: true }));
	flushSync();
}
function pick(label: string) {
	rows().find((one) => one.textContent === label)!.click();
	flushSync();
}

describe('the options of an Autocomplete', () => {
	it('are all there when the field is pressed, in the order of the product, and not before', () => {
		draw();
		input().focus();
		flushSync();
		expect(isOpen()).toBe(false);
		expect(input().getAttribute('aria-expanded')).toBe('false');
		press();
		expect(names()).toEqual(cities.map((one) => one.label));
		expect(input().getAttribute('aria-expanded')).toBe('true');
		expect(document.getElementById(input().getAttribute('aria-controls')!)!.getAttribute('role')).toBe('listbox');
	});

	it.each([
		['mexico', ['Ciudad de México'], 'México'],
		['COMITÁN', ['Comitán'], 'Comitán'],
		['  san   j', ['San Juan Chamula'], 'San J'],
		['tu', ['Tuxtla Gutiérrez'], 'Tu']
	])('are the ones that have «%s», without looking at accents, case or spaces, with what matches marked', (text, found, matched) => {
		draw();
		type(text);
		expect(names()).toEqual(found);
		expect(marks()).toEqual([matched]);
	});

	it('are a list of the field for a screen reader: it is a combobox with a list of its same name', () => {
		draw();
		expect([input().getAttribute('role'), input().getAttribute('aria-autocomplete')]).toEqual(['combobox', 'list']);
		press();
		const list = document.querySelector('[role="listbox"]')!;
		expect(document.getElementById(list.getAttribute('aria-labelledby')!)!.textContent!.trim()).toBe('Ciudad');
		expect([...list.children].every((one) => one.getAttribute('role') === 'option')).toBe(true);
	});

	it('hand each focus and each click of the field to the product too', () => {
		const heard: string[] = [];
		draw({ onfocus: () => heard.push('focus'), onclick: () => heard.push('click') });
		press();
		expect([heard, isOpen()]).toEqual([['focus', 'click'], true]);
	});

	it('choose one with a press: the field says its name, the list goes and the focus stays', () => {
		const state = draw();
		type('san');
		expect(state.value).toBeNull();
		pick('San Luis Potosí');
		expect([state.value, input().value, isOpen()]).toEqual([valueOf('San Luis Potosí'), 'San Luis Potosí', false]);
		expect(document.activeElement).toBe(input());
		expect(input().hasAttribute('aria-controls')).toBe(false);
	});

	it('are all there again, with what is chosen selected to write over it, when the field that has one is pressed', () => {
		draw({ value: valueOf('Guadalajara') });
		expect(input().value).toBe('Guadalajara');
		press();
		expect(names()).toHaveLength(9);
		expect(marks()).toEqual(Array(9).fill(undefined));
		expect([input().selectionStart, input().selectionEnd]).toEqual([0, 'Guadalajara'.length]);
	});

	it('follow the product, which can change what is chosen and what there is', () => {
		const state = draw();
		type('san');
		state.value = valueOf('Comitán');
		flushSync();
		expect(input().value).toBe('Comitán');
		// One that is no longer offered keeps its name, which is still what is chosen
		state.options = cities.slice(0, 2);
		flushSync();
		expect(input().value).toBe('Comitán');
		state.value = null;
		flushSync();
		expect(input().value).toBe('');
	});

	it.each(['disabled', 'readonly'])('are not shown by a field that is %s', (prop) => {
		draw({ [prop]: true, value: valueOf('Comitán') });
		press();
		expect([isOpen(), input().value]).toEqual([false, 'Comitán']);
	});

	it('go with a field that is turned off while they show', () => {
		const state = draw({ disabled: false });
		press();
		state.disabled = true;
		flushSync();
		expect(isOpen()).toBe(false);
	});
});

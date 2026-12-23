// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Field from '../Field.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

/** A field as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({ label: 'Nombre', value: null, type: undefined, decimals: undefined, currency: undefined, action: undefined, help: undefined, error: undefined, checking: undefined, success: undefined, submitted: false, ...props });
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted = mount(Field as never, { target, props: bound as never });
	flushSync();
	return state;
}

const input = () => document.querySelector<HTMLInputElement>('input:not([type="hidden"])')!;
const status = () => document.querySelector<HTMLElement>('[role="status"]')!;
const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();
/** What a screen reader reads after the name of the field. */
const described = () => (input().getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => text(document.getElementById(id))).join(' ');

/** Writes at the end of the field, as the keys do: the browser asks first, and what is refused is not written. */
function type(...pieces: string[]) {
	input().focus();
	for (const data of pieces) {
		const inputType = data.length > 1 ? 'insertFromPaste' : 'insertText';
		if (!input().dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, data, inputType }))) continue;
		input().value += data;
		input().dispatchEvent(new InputEvent('input', { bubbles: true, data, inputType }));
		flushSync();
	}
}

/** Leaves the whole field with another text, as selecting it all and writing over it. */
function write(all: string) {
	input().focus();
	input().value = '';
	input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
	flushSync();
	type(...all);
}

function leave() {
	input().dispatchEvent(new Event('change', { bubbles: true }));
	input().blur();
	flushSync();
}

describe('Field', () => {
	it('carries its name, its help, whether it can be left empty and its count', () => {
		draw({ label: 'Apodo', help: 'Lo ven los demás.', optional: 'opcional', maxlength: 20, count: (written: number, max: number) => `${written} de ${max}` });
		expect(text(document.querySelector('.t-field > label.t-label'))).toBe('Apodo (opcional)');
		expect(input().labels![0]).toBe(document.querySelector('label'));
		expect(text(status())).toBe('Lo ven los demás.');
		expect(text(document.querySelector('.t-field-foot > .t-help'))).toBe('0 de 20');
		type(...'Anita');
		expect(text(document.querySelector('.t-field-foot > .t-help'))).toBe('5 de 20');
		expect(described()).toBe('Lo ven los demás. 5 de 20');
		expect(status().contains(document.querySelector('.t-field-foot > .t-help'))).toBe(false);
	});

	it('says nothing under it when it has nothing to say, and keeps the description of the product', () => {
		document.body.innerHTML = '<p id="mine">Mío</p>';
		draw({ 'aria-describedby': 'mine', id: 'own' });
		expect(document.querySelector('.t-help')).toBeNull();
		expect(described()).toBe('Mío');
		expect(document.querySelector('label')!.htmlFor).toBe('own');
	});

	it.each([
		['text', { type: 'text', inputMode: '' }, ''],
		['email', { type: 'email', inputMode: '' }, ''],
		['url', { type: 'url', inputMode: '' }, ''],
		['tel', { type: 'tel', inputMode: '' }, ''],
		['number', { type: 'text', inputMode: 'numeric' }, ''],
		['money', { type: 'text', inputMode: 'decimal' }, '$'],
		['percent', { type: 'text', inputMode: 'numeric' }, '%'],
		['password', { type: 'password', inputMode: '' }, ''],
		['search', { type: 'search', inputMode: '' }, 'icon']
	])('brings the keyboard and what goes inside of %s', (type, keyboard, inside) => {
		draw({ type });
		expect({ type: input().type, inputMode: input().getAttribute('inputmode') ?? '' }).toEqual(keyboard);
		const start = document.querySelector('.t-affix > :is(.pre, svg.t-ico)');
		const end = document.querySelector('.t-affix > .suf');
		expect([start?.matches('svg') ? 'icon' : text(start), text(end)].filter(Boolean).join()).toBe(inside);
	});

	it('takes the decimal keyboard when a number has decimals, and the whole one for a currency that has none', () => {
		const state = draw({ type: 'number', decimals: 2 });
		expect(input().getAttribute('inputmode')).toBe('decimal');
		state.type = 'money';
		state.decimals = undefined;
		state.currency = 'JPY';
		flushSync();
		expect(input().getAttribute('inputmode')).toBe('numeric');
		expect(text(document.querySelector('.pre'))).toBe('¥');
	});

	it('writes the key of its currency at the end when there is more than one', () => {
		draw({ type: 'money', currency: 'USD', showCurrency: true });
		expect(text(document.querySelector('.pre'))).toBe('$');
		expect(text(document.querySelector('.suf'))).toBe('USD');
	});

	it('starts with an icon or a prefix, never both', () => {
		draw({ type: 'tel', prefix: '+52', icon: 'M0 0Z' });
		expect(text(document.querySelector('.t-affix > .pre'))).toBe('+52');
		expect(document.querySelector('.t-affix > svg')).toBeNull();
		unmount(mounted!);
		draw({ icon: 'M0 0Z' });
		expect(document.querySelector('.t-affix > svg.t-ico[aria-hidden="true"] > path')!.getAttribute('d')).toBe('M0 0Z');
	});

	it('ends in a unit or in one button of the product, never both', () => {
		const pressed: string[] = [];
		const state = draw({ suffix: 'kg' });
		expect(text(document.querySelector('.t-affix > .suf'))).toBe('kg');
		state.action = { icon: 'M0 0Z', label: 'Generar otro código', onclick: () => pressed.push('renew') };
		flushSync();
		expect(document.querySelector('.suf')).toBeNull();
		const buttons = document.querySelectorAll<HTMLButtonElement>('.t-affix--end > button.t-fieldbtn');
		expect([...buttons].map((one) => [one.type, one.getAttribute('aria-label')])).toEqual([['button', 'Generar otro código']]);
		buttons[0].click();
		expect(pressed).toEqual(['renew']);
	});
});

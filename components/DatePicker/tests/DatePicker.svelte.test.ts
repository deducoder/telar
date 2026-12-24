// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Field from '../../Field/Field.svelte';
import DatePicker from '../DatePicker.svelte';

let mounted: Record<string, unknown>[] = [];

afterEach(() => {
	for (const one of mounted) unmount(one);
	mounted = [];
	document.body.innerHTML = '';
});

/** A field of a day as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, component: unknown = DatePicker, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({ label: 'Fecha', value: null, help: undefined, optional: undefined, error: undefined, submitted: false, min: undefined, max: undefined, ...props });
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted.push(mount(component as never, { target, props: bound as never }));
	flushSync();
	return state;
}

const control = () => document.querySelector<HTMLElement>('#day')!;
const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();
const status = () => text(document.querySelector('[role="status"]'));
const described = () => (control().getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => text(document.getElementById(id))).join(' ');

/** Goes to the field and leaves it. */
function leave() {
	control().focus();
	control().blur();
	flushSync();
}

describe('the name, the help and the answer of a DatePicker', () => {
	const settings = { id: 'day', label: 'Fecha', help: 'El primer día.', optional: 'opcional', error: 'Ese día ya está ocupado.' };
	/** What the frame of a field draws around its control, without the ids of each one. */
	const frame = (target: Element) => {
		const copy = target.querySelector('.t-field')!.cloneNode(true) as Element;
		copy.querySelector('.t-affix')!.replaceWith('·');
		return copy.outerHTML.replace(/ (id|for)="[^"]*"/g, '').replace(/<!--.*?-->/g, '');
	};

	it.each([false, true])('are drawn as those of Field, with its form sent: %s', (submitted) => {
		const [mine, field] = [0, 1].map(() => document.body.appendChild(document.createElement('div')));
		draw({ ...settings, submitted }, DatePicker, mine);
		draw({ ...settings, submitted }, Field, field);
		expect(frame(mine)).toBe(frame(field));
		expect(text(mine.querySelector('.t-label'))).toBe('Fecha (opcional)');
		expect(text(mine.querySelector('.t-help'))).toBe(submitted ? 'Ese día ya está ocupado.' : 'El primer día.');
	});

	it('says the error after the field is left, in the place of the help, and marks the field', () => {
		draw(settings);
		expect(status()).toBe('El primer día.');
		expect(document.querySelector('.t-input.is-error')).toBeNull();
		leave();
		expect(status()).toBe('Ese día ya está ocupado.');
		expect(described()).toBe('Ese día ya está ocupado.');
		expect(document.querySelector('.t-input.is-error')).not.toBeNull();
	});

	it('says the error when its form is sent, and forgets it when the form is reset', async () => {
		const form = document.body.appendChild(document.createElement('form'));
		form.addEventListener('submit', (event) => event.preventDefault());
		draw({ ...settings, value: '2026-12-22' }, DatePicker, form);
		form.requestSubmit();
		flushSync();
		expect(status()).toBe('Ese día ya está ocupado.');
		form.reset();
		await new Promise((done) => setTimeout(done));
		flushSync();
		expect(status()).toBe('El primer día.');
	});

	it('starts over when the product empties it', () => {
		const state = draw({ ...settings, value: '2026-12-22' });
		leave();
		expect(status()).toBe('Ese día ya está ocupado.');
		state.value = null;
		flushSync();
		expect(status()).toBe('El primer día.');
	});
});

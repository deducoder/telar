// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Field from '../../Field/Field.svelte';
import TimePicker from '../TimePicker.svelte';

let mounted: Record<string, unknown>[] = [];

afterEach(() => {
	for (const one of mounted) unmount(one);
	mounted = [];
	document.body.innerHTML = '';
});

/** A field of a time as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, component: unknown = TimePicker, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({ label: 'Hora', value: null, help: undefined, optional: undefined, error: undefined, submitted: false, min: undefined, max: undefined, ...props });
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted.push(mount(component as never, { target, props: bound as never }));
	flushSync();
	return state;
}

const control = () => document.querySelector<HTMLElement>('#time')!;
const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();
const status = () => text(document.querySelector('[role="status"]'));
const described = () => (control().getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => text(document.getElementById(id))).join(' ');

/** Goes to the field and leaves it. */
async function leave() {
	control().focus();
	control().blur();
	await new Promise((done) => setTimeout(done));
	flushSync();
}

describe('the name, the help and the answer of a TimePicker', () => {
	const settings = { id: 'time', label: 'Hora', help: 'Te llega a esta hora.', optional: 'opcional', error: 'Esa hora ya está ocupada.' };
	/** What the frame of a field draws around its control, without the ids of each one. */
	const frame = (target: Element) => {
		const copy = target.querySelector('.t-field')!.cloneNode(true) as Element;
		copy.querySelector('.t-label')!.nextElementSibling!.replaceWith('·');
		return copy.outerHTML.replace(/ (id|for)="[^"]*"/g, '').replace(/<!--.*?-->/g, '');
	};

	it.each([false, true])('are drawn as those of Field, with its form sent: %s', (submitted) => {
		const [mine, field] = [0, 1].map(() => document.body.appendChild(document.createElement('div')));
		draw({ ...settings, submitted }, TimePicker, mine);
		draw({ ...settings, submitted }, Field, field);
		expect(frame(mine)).toBe(frame(field));
		expect(text(mine.querySelector('.t-label'))).toBe('Hora (opcional)');
		expect(text(mine.querySelector('.t-help'))).toBe(submitted ? 'Esa hora ya está ocupada.' : 'Te llega a esta hora.');
	});

	it('says the error after the field is left, in the place of the help, and marks the field', async () => {
		draw(settings);
		expect(status()).toBe('Te llega a esta hora.');
		expect(document.querySelector('.t-input.is-error')).toBeNull();
		await leave();
		expect(status()).toBe('Esa hora ya está ocupada.');
		expect(described()).toBe('Esa hora ya está ocupada.');
		expect(document.querySelector('.t-input.is-error')).not.toBeNull();
	});

	it('says the error when its form is sent, and forgets it when the form is reset', async () => {
		const form = document.body.appendChild(document.createElement('form'));
		form.addEventListener('submit', (event) => event.preventDefault());
		draw({ ...settings, value: '10:30' }, TimePicker, form);
		form.requestSubmit();
		flushSync();
		expect(status()).toBe('Esa hora ya está ocupada.');
		form.reset();
		await new Promise((done) => setTimeout(done));
		flushSync();
		expect(status()).toBe('Te llega a esta hora.');
	});

	it('starts over when the product empties it', async () => {
		const state = draw({ ...settings, value: '10:30' });
		await leave();
		expect(status()).toBe('Esa hora ya está ocupada.');
		state.value = null;
		flushSync();
		expect(status()).toBe('Te llega a esta hora.');
	});
});

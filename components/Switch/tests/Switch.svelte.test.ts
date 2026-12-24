// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Switch from '../Switch.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

/** A switch as a product writes it, with `checked` bound. */
function draw(props: Record<string, unknown> = {}) {
	const state = $state<Record<string, unknown>>({ label: 'Recibir avisos', checked: false, disabled: false, ...props });
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted = mount(Switch as never, { target: document.body, props: bound as never });
	flushSync();
	return state;
}

const row = () => document.querySelector<HTMLLabelElement>('label.t-line')!;
const control = () => row().querySelector<HTMLInputElement>('input.t-switch')!;

describe('Switch', () => {
	it('is a switch of the browser at the end of a line, after its name', () => {
		draw();
		expect(row().firstElementChild!.textContent).toBe('Recibir avisos');
		expect(row().lastElementChild).toBe(control());
		expect([control().type, control().getAttribute('role'), control().checked]).toEqual(['checkbox', 'switch', false]);
	});

	it('has a second line only when the product writes it', () => {
		draw();
		expect(row().querySelector('small')).toBeNull();
		unmount(mounted!);
		draw({ detail: 'Por correo, una vez al día.' });
		expect(row().querySelector('span > small')!.textContent).toBe('Por correo, una vez al día.');
	});

	it('looks off and does not answer when it cannot be touched', () => {
		const state = draw({ disabled: true });
		expect(row().classList.contains('is-off')).toBe(true);
		row().click();
		flushSync();
		expect([control().disabled, state.checked]).toEqual([true, false]);
		state.disabled = false;
		flushSync();
		expect([control().disabled, row().classList.contains('is-off')]).toEqual([false, false]);
	});

	it('changes with a tap on any part of its line, follows the product and gives its attributes to the switch', () => {
		const seen: boolean[] = [];
		const state = draw({ name: 'avisos', onchange: (event: Event) => seen.push((event.currentTarget as HTMLInputElement).checked) });
		row().click();
		flushSync();
		expect([state.checked, control().checked, seen]).toEqual([true, true, [true]]);
		state.checked = false;
		flushSync();
		expect(control().checked).toBe(false);
		expect(control().name).toBe('avisos');
	});
});

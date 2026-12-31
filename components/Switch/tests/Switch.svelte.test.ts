// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Switch from '../Switch.svelte';
import SwitchFormFixture from '../../../tests/browser/fixtures/SwitchFormFixture.svelte';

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

describe('Switch in a form', () => {
	const form = () => document.querySelector<HTMLFormElement>('#form')!;
	const value = () => document.querySelector('#value')!.textContent;
	/** Three switches in the form of a product: the first came on and the last cannot be touched. */
	const page = () => {
		mounted = mount(SwitchFormFixture, { target: document.body });
		flushSync();
	};
	const tap = (name: string) => {
		[...document.querySelectorAll<HTMLElement>('label.t-line')].find((one) => one.textContent!.includes(name))!.click();
		flushSync();
	};

	it('is sent with its name while it is on, and nothing while it is off or cannot be touched', () => {
		page();
		const sent = () => [...new FormData(form())];
		expect(sent()).toEqual([['avisos', 'on']]);
		tap('Perfil visible');
		tap('Recibir avisos');
		expect(sent()).toEqual([['visible', 'on']]);
		expect(value()).toBe('false true');
	});

	it('goes back with its form to how the page came, and tells the product', async () => {
		page();
		tap('Perfil visible');
		expect(value()).toBe('true true');
		form().reset();
		await vi.waitFor(() => expect(document.querySelector<HTMLInputElement>('#visible')!.checked).toBe(false));
		await vi.waitFor(() => expect(value()).toBe('true false'));
	});
});

describe('Switch with an error', () => {
	const read = (attribute: string) => (control().getAttribute(attribute) ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)!.textContent).join(' ');
	const error = () => row().querySelector<HTMLElement>('.t-line-error')!;

	it('says it at once under its description, in its own line, and takes it away with the product', () => {
		const state = draw({ detail: 'Por correo.', error: undefined });
		expect([error().classList.contains('is-on'), error().textContent, control().getAttribute('aria-invalid')]).toEqual([false, '', null]);
		state.error = 'No se guardó. Prueba otra vez.';
		flushSync();
		expect([error().classList.contains('is-on'), error().textContent, control().getAttribute('aria-invalid')]).toEqual([true, 'No se guardó. Prueba otra vez.', 'true']);
		expect(error().previousElementSibling!.textContent).toBe('Por correo.');
		expect(error().querySelector('svg.t-ico')!.getAttribute('aria-hidden')).toBe('true');
		state.error = undefined;
		flushSync();
		expect([error().classList.contains('is-on'), control().getAttribute('aria-invalid'), read('aria-describedby')]).toEqual([false, null, 'Por correo.']);
	});

	it('keeps its text while its line closes, and drops it once it has closed', () => {
		const state = draw({ error: 'No se guardó.' });
		state.error = undefined;
		flushSync();
		expect(error().textContent).toBe('No se guardó.');
		const over = (propertyName: string) => {
			error().firstElementChild!.dispatchEvent(Object.assign(new Event('transitionend', { bubbles: true }), { propertyName }));
			flushSync();
		};
		over('opacity');
		expect(error().textContent).toBe('No se guardó.');
		over('visibility');
		expect(error().textContent).toBe('');
	});

	it('goes under its name when it has no description', () => {
		draw({ error: 'No se guardó.' });
		expect(error().previousElementSibling!.textContent).toBe('Recibir avisos');
		expect(read('aria-describedby')).toBe('No se guardó.');
	});

	it('is read by a screen reader as its name, and its description and its error apart, with the ones of the product', () => {
		document.body.innerHTML = '<p id="more">De este mes.</p>';
		draw({ detail: 'Por correo.', error: 'No se guardó.', 'aria-describedby': 'more' });
		expect([read('aria-labelledby'), read('aria-describedby')]).toEqual(['Recibir avisos', 'Por correo. No se guardó. De este mes.']);
		unmount(mounted!);
		draw({ 'aria-label': 'Avisos de pago' });
		expect([control().getAttribute('aria-label'), control().hasAttribute('aria-labelledby')]).toEqual(['Avisos de pago', false]);
	});

	it('is announced from a place that is always there, as the error of Field', () => {
		const state = draw({ error: undefined });
		const place = error();
		expect([place.getAttribute('role'), place.textContent]).toEqual(['status', '']);
		state.error = 'No se guardó.';
		flushSync();
		expect([error() === place, place.textContent]).toEqual([true, 'No se guardó.']);
	});
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { symbolMarkup } from '../../shared/status';
import Checkbox from '../Checkbox.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

/** A checkbox as a product writes it: `checked` is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({ label: 'Acepto los términos', checked: false, disabled: false, help: undefined, error: undefined, submitted: false, ...props });
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted = mount(Checkbox as never, { target, props: bound as never });
	flushSync();
	return state;
}

const line = () => document.querySelector<HTMLLabelElement>('.t-field > label.t-checkline')!;
const box = () => line().querySelector<HTMLInputElement>('input.t-check')!;
const status = () => document.querySelector<HTMLElement>('.t-field > .t-field-foot > [role="status"]')!;
const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();
/** What a screen reader reads after its name. */
const described = () => (box().getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => text(document.getElementById(id))).join(' ');
const leave = () => {
	box().focus();
	box().blur();
	flushSync();
};

describe('Checkbox', () => {
	it('is a check of the browser with its name beside it, and a second line only when the product writes it', () => {
		draw();
		expect([box().type, box().checked, text(line().querySelector('span'))]).toEqual(['checkbox', false, 'Acepto los términos']);
		expect(line().querySelector('small')).toBeNull();
		unmount(mounted!);
		draw({ detail: 'Los puedes leer después.' });
		expect(text(line().querySelector('span > small'))).toBe('Los puedes leer después.');
	});

	it('changes with a tap on its line, follows the product and gives its attributes to the check', () => {
		const seen: boolean[] = [];
		const state = draw({ name: 'terminos', value: 'si', onchange: (event: Event) => seen.push((event.currentTarget as HTMLInputElement).checked) });
		line().click();
		flushSync();
		expect([state.checked, seen]).toEqual([true, [true]]);
		state.checked = false;
		flushSync();
		expect([box().checked, box().name, box().value]).toEqual([false, 'terminos', 'si']);
	});

	it('looks off and does not answer when it cannot be touched', () => {
		const state = draw({ disabled: true });
		expect(line().classList.contains('is-off')).toBe(true);
		line().click();
		flushSync();
		expect([box().disabled, state.checked]).toEqual([true, false]);
	});

	it('takes a text with links in place of its name, which is what a screen reader hears', () => {
		draw({ detail: 'Los puedes leer después.', children: createRawSnippet(() => ({ render: () => '<span>Acepto los <a href="#terms">términos</a></span>' })) });
		expect(line().querySelector('a')!.textContent).toBe('términos');
		expect(box().getAttribute('aria-label')).toBe('Acepto los términos Los puedes leer después.');
	});
});

describe('the help and the error of a Checkbox', () => {
	it('says its help under its line, as a field does, and a screen reader reads it', () => {
		draw({ help: 'Puedes cambiarlo después.' });
		expect(text(status().querySelector('.t-help'))).toBe('Puedes cambiarlo después.');
		expect(described()).toBe('Puedes cambiarlo después.');
	});

	it('says its error in the place of the help on leaving it, on sending its form or with submitted, never before', () => {
		const wrong = () => [box().getAttribute('aria-invalid'), text(status().querySelector('.t-help--error'))];
		const error = 'Acepta los términos para seguir.';
		draw({ help: 'Léelos.', error });
		expect(wrong()).toEqual([null, undefined]);
		leave();
		expect(wrong()).toEqual(['true', error]);
		expect(described()).toBe(error);
		expect(status().querySelector('svg')!.innerHTML).toBe(symbolMarkup('failed'));
		unmount(mounted!);

		const form = document.createElement('form');
		form.addEventListener('submit', (event) => event.preventDefault());
		document.body.append(form);
		draw({ error }, form);
		form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect(wrong()).toEqual(['true', error]);
		unmount(mounted!);

		const state = draw({ error });
		state.submitted = true;
		flushSync();
		expect(wrong()).toEqual(['true', error]);
	});

	it('takes its error away when it is marked, and says it again when the mark is taken off', () => {
		const wrong = () => text(status().querySelector('.t-help--error'));
		const state = draw({ error: 'Acepta los términos para seguir.', submitted: true });
		expect(wrong()).toBe('Acepta los términos para seguir.');
		line().click();
		flushSync();
		expect([state.checked, wrong(), box().getAttribute('aria-invalid')]).toEqual([true, undefined, null]);
		line().click();
		flushSync();
		expect(wrong()).toBe('Acepta los términos para seguir.');
	});

	it('says the error that the product finds in a marked one, when it is another or its form is sent again', () => {
		const wrong = () => text(status().querySelector('.t-help--error'));
		const form = document.createElement('form');
		form.addEventListener('submit', (event) => event.preventDefault());
		document.body.append(form);
		const state = draw({ error: 'Acepta los términos.', submitted: true }, form);
		line().click();
		flushSync();
		expect(wrong()).toBeUndefined();
		state.error = 'Los términos cambiaron.';
		flushSync();
		expect(wrong()).toBe('Los términos cambiaron.');
		line().click();
		line().click();
		flushSync();
		expect(wrong()).toBeUndefined();
		form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect(wrong()).toBe('Los términos cambiaron.');
	});
});

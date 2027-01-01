// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Field from '../../Field/Field.svelte';
import TimePicker from '../TimePicker.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import TimeFormFixture from '../../../tests/browser/fixtures/TimeFormFixture.svelte';
import TimePickerFixture from '../../../tests/browser/fixtures/TimePickerFixture.svelte';

let mounted: Record<string, unknown>[] = [];

afterEach(() => {
	for (const one of mounted) unmount(one);
	mounted = [];
	document.body.innerHTML = '';
	mode.development = true;
	forgetDeprecations();
	vi.restoreAllMocks();
});

/** A field of a time as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, component: unknown = TimePicker, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({ label: 'Hora', value: null, help: undefined, optional: undefined, error: undefined, submitted: false, min: undefined, max: undefined, step: undefined, hourCycle: undefined, invalidText: undefined, disabled: false, ...props });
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

/** Writes in the field, which has the focus. */
function write(typed: string) {
	control().focus();
	(control() as HTMLInputElement).value = typed;
	control().dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
}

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

describe('a time that the product gives and the field does not offer', () => {
	const native = () => document.querySelector<HTMLInputElement>('input[type="time"]')!;

	it.each([
		['step', { value: '10:20', step: 15 }, 'Los minutos van de 15 en 15'],
		['min', { value: '08:00', min: '09:00' }, 'Elige 09:00 o más tarde'],
		['max', { value: '19:00', min: '09:00', max: '18:00', hourCycle: 12 }, 'Elige entre 9:00 am y 6:00 pm']
	])('is not changed, keeps its form from being sent and is said on leaving: %s', async (_, props, says) => {
		const state = draw({ id: 'time', step: 1, hourCycle: 24, ...props });
		expect(status()).toBe('');
		expect(native().validity.customError).toBe(true);
		expect(native().validationMessage).toBe(says);
		await leave();
		expect(status()).toBe(says);
		expect(state.value).toBe(props.value);
	});

	it.each(['step', 'min', 'max', 'format'])('says it in the words of the product, which hears why: %s', async (why) => {
		const values = { step: '10:20', min: '08:00', max: '19:00', format: null };
		draw({ id: 'time', value: values[why as 'step'], step: 15, min: '09:00', max: '18:00', error: 'Otro error', invalidText: (reason: string) => `Producto: ${reason}` });
		if (why === 'format') {
			(control() as HTMLInputElement).value = 'x';
			control().dispatchEvent(new Event('input', { bubbles: true }));
		}
		await leave();
		expect(status()).toBe(`Producto: ${why}`);
		expect(native().validationMessage).toBe(`Producto: ${why}`);
	});

	it('says nothing of what nobody can change', async () => {
		draw({ id: 'time', value: '10:20', step: 15, disabled: true, submitted: true });
		expect(status()).toBe('');
		expect(native().validationMessage).toBe('');
	});
});

describe('a time that is typed', () => {
	/** The field in a page of a product, with its value next to it. */
	const page = (component: unknown, props: Record<string, string> = {}) => {
		mounted.push(mount(component as never, { target: document.body, props: props as never }));
		flushSync();
	};
	const shown = () => (control() as HTMLInputElement).value;
	const value = () => document.querySelector('#value')!.textContent;

	it('empties the value when everything is erased', async () => {
		page(TimePickerFixture);
		expect([shown(), value()]).toEqual(['10:30', '10:30']);
		write('');
		await leave();
		expect([shown(), value()]).toEqual(['', '']);
	});

	it.each([
		['una hora antes de min', { min: '09:00', max: '18:00' }, '8:00', 'Elige entre 09:00 y 18:00'],
		['una hora después de max', { min: '09:00', max: '18:00' }, '18:15', 'Elige entre 09:00 y 18:00'],
		['una hora antes del único límite', { min: '09:10' }, '8:00', 'Elige 09:15 o más tarde'],
		['una hora después del único límite', { max: '18:00' }, '19:00', 'Elige 18:00 o antes'],
		['una hora después de un horario que cruza la medianoche', { min: '18:00', max: '02:00', step: '1' }, '03:00', 'Elige entre 18:00 y 02:00'],
		['una hora antes de un horario que cruza la medianoche', { min: '18:00', max: '02:00', step: '1' }, '17:59', 'Elige entre 18:00 y 02:00'],
		['lo mismo en 12 horas', { min: '18:00', max: '02:00', cycle: '12' }, '3 am', 'Elige entre 6:00 pm y 2:00 am'],
		['un minuto que no se ofrece en ese horario', { min: '18:00', max: '02:00' }, '01:20', 'Los minutos van de 15 en 15'],
		['un texto que no es una hora', {}, 'mañana', 'Escribe una hora, como 10:15'],
		['un texto que no es una hora, con un ejemplo que sí se ofrece', { min: '12:00', step: '30' }, '25', 'Escribe una hora, como 12:00']
	])('dice por qué al salir: %s', async (_, props, typed, says) => {
		page(TimeFormFixture, { value: '', ...props });
		write(typed);
		expect(status()).toBe('');
		await leave();
		expect(status()).toBe(says);
		// What was written stays there to be corrected, and it is not the time
		expect([shown(), value(), control().getAttribute('aria-invalid')]).toEqual([typed, '', 'true']);
		// It is not sent either, and the focus goes back to it
		document.querySelector<HTMLElement>('#send')!.click();
		flushSync();
		await tick();
		expect(document.querySelector('#sent')!.textContent).toBe('');
		expect(document.activeElement).toBe(control());
	});
});

describe('the button that leaves a TimePicker empty', () => {
	it('is there with its word, and not without it', () => {
		const state = draw({ id: 'time', value: '10:30', optional: 'opcional' });
		expect(document.querySelectorAll('button[aria-label="Borrar"]')).toHaveLength(1);
		state.optional = undefined;
		flushSync();
		expect(document.querySelectorAll('button[aria-label="Borrar"]')).toHaveLength(0);
	});
});

describe('a value that is not HH:MM', () => {
	const shown = () => (control() as HTMLInputElement).value;

	it('is shown without its seconds, and stays as the product gave it until the person changes it', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const state = draw({ id: 'time', value: '09:05:00' });
		expect([shown(), document.querySelector<HTMLInputElement>('input[type="time"]')!.value]).toEqual(['09:05', '09:05']);
		await leave();
		expect(state.value).toBe('09:05:00');
		(control() as HTMLInputElement).value = '9:10';
		control().dispatchEvent(new Event('input', { bubbles: true }));
		await leave();
		expect([state.value, shown()]).toEqual(['09:10', '09:10']);
		expect(warn).not.toHaveBeenCalled();
	});

	it('is told once, and only in development, when it is no time', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		mode.development = false;
		draw({ value: '9:05' });
		expect(warn).not.toHaveBeenCalled();
		mode.development = true;
		draw({ value: '9:05' });
		draw({ value: '9:05' });
		for (const value of ['', null, undefined, '09:05']) draw({ value });
		expect(warn.mock.calls).toEqual([['TimePicker: the value «9:05» is not a time, so the field is empty. Use `HH:MM`, as `09:05`.']]);
	});
});

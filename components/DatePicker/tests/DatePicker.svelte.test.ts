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
async function leave() {
	control().focus();
	control().blur();
	await new Promise((done) => setTimeout(done));
	flushSync();
}

describe('the name, the help and the answer of a DatePicker', () => {
	const settings = { id: 'day', label: 'Fecha', help: 'El primer día.', optional: 'opcional', error: 'Ese día ya está ocupado.' };
	/** What the frame of a field draws around its control, without the ids of each one. */
	const frame = (target: Element) => {
		const copy = target.querySelector('.t-field')!.cloneNode(true) as Element;
		copy.querySelector('.t-label')!.nextElementSibling!.replaceWith('·');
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

	it('says the error after the field is left, in the place of the help, and marks the field', async () => {
		draw(settings);
		expect(status()).toBe('El primer día.');
		expect(document.querySelector('.t-input.is-error')).toBeNull();
		await leave();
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

	it('starts over when the product empties it', async () => {
		const state = draw({ ...settings, value: '2026-12-22' });
		await leave();
		expect(status()).toBe('Ese día ya está ocupado.');
		state.value = null;
		flushSync();
		expect(status()).toBe('El primer día.');
	});
});

const button = () => document.querySelector<HTMLButtonElement>('button#day')!;
const native = () => document.querySelector<HTMLInputElement>('input[type="date"]')!;
const calendar = () => document.querySelector<HTMLElement>('[role="dialog"]')!;

describe('the calendar of Telar in a DatePicker', () => {
	it('opens from a button that says its name and its day, and keeps the field of the browser for its form', () => {
		const form = document.body.appendChild(document.createElement('form'));
		draw({ id: 'day', name: 'start', value: '2026-12-22' }, DatePicker, form);
		const said = button().getAttribute('aria-labelledby')!.split(' ').map((id) => text(document.getElementById(id))).join(' ');
		expect(said).toBe('Fecha 22 de diciembre de 2026');
		expect(document.querySelector('label')!.htmlFor).toBe('day');
		expect([button().getAttribute('aria-haspopup'), button().getAttribute('aria-expanded')]).toEqual(['dialog', 'false']);
		expect([native().tabIndex, native().getAttribute('aria-hidden')]).toEqual([-1, 'true']);
		expect(new FormData(form).get('start')).toBe('2026-12-22');
		button().click();
		flushSync();
		expect(button().getAttribute('aria-expanded')).toBe('true');
		expect(document.getElementById(calendar().getAttribute('aria-labelledby')!)!.textContent).toBe('Fecha');
	});

	it('asks for a day when it has none, in the words of the product', () => {
		const state = draw({ id: 'day', placeholder: undefined, locale: undefined });
		expect(text(button())).toBe('Elige un día');
		state.placeholder = 'Pick a day';
		flushSync();
		expect(text(button())).toBe('Pick a day');
		state.locale = 'en-US';
		state.value = '2026-12-22';
		flushSync();
		expect(text(button())).toBe('December 22, 2026');
	});

	const show = () => {
		button().click();
		flushSync();
	};
	const pick = (day: string) => {
		document.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)!.click();
		flushSync();
	};

	it('chooses the day that is touched, closes and gives the focus back to the field', () => {
		const state = draw({ id: 'day', value: '2026-12-22' });
		show();
		pick('2026-12-05');
		expect(state.value).toBe('2026-12-05');
		expect(text(button())).toBe('5 de diciembre de 2026');
		expect(native().value).toBe('2026-12-05');
		expect(button().getAttribute('aria-expanded')).toBe('false');
		expect(document.activeElement).toBe(button());
	});

	it('chooses a day of the month next to it too, and opens again at the month of that day', () => {
		const state = draw({ id: 'day', value: '2026-12-22' });
		show();
		pick('2027-01-03');
		expect(state.value).toBe('2027-01-03');
		show();
		expect(document.querySelector('.t-cal-title')!.textContent).toBe('Enero 2027');
		expect(document.querySelector('[aria-selected="true"] [data-day]')!.getAttribute('data-day')).toBe('2027-01-03');
	});

	it('does not open when it is disabled', () => {
		draw({ id: 'day', disabled: true });
		button().click();
		flushSync();
		expect(button().getAttribute('aria-expanded')).toBe('false');
	});
});

describe('a day that a DatePicker cannot take', () => {
	const limits = { id: 'day', min: '2026-12-10', max: '2026-12-20', invalidText: (why: string) => (why === 'min' ? 'Desde el 10 de diciembre.' : 'Hasta el 20 de diciembre.') };

	it.each([
		['2026-12-09', 'Desde el 10 de diciembre.'],
		['2026-12-21', 'Hasta el 20 de diciembre.']
	])('is kept, and said when the field is left: %s', async (value, said) => {
		const state = draw({ ...limits, value, error: 'Ese día ya está ocupado.' });
		expect(status()).toBe('');
		await leave();
		expect(state.value).toBe(value);
		expect(status()).toBe(said);
		expect(button().classList.contains('is-error')).toBe(true);
		state.value = '2026-12-15';
		flushSync();
		expect(status()).toBe('Ese día ya está ocupado.');
	});

	it('only marks the field when the product has no words for it', async () => {
		draw({ ...limits, invalidText: undefined, value: '2026-12-09' });
		await leave();
		expect(status()).toBe('');
		expect(button().classList.contains('is-error')).toBe(true);
	});
});

describe('the button that empties a DatePicker', () => {
	const clear = () => document.querySelector<HTMLButtonElement>('.t-fieldbtn');

	it('is only in the one that can be left empty, and only while it has a day and can change', () => {
		const state = draw({ id: 'day', value: '2026-12-22', disabled: false });
		expect(clear()).toBeNull();
		state.optional = 'opcional';
		flushSync();
		expect([clear()!.getAttribute('aria-label'), clear()!.classList.contains('is-out')]).toEqual(['Borrar', false]);
		state.disabled = true;
		flushSync();
		expect(clear()!.classList.contains('is-out')).toBe(true);
		state.disabled = false;
		state.value = null;
		flushSync();
		expect(clear()!.classList.contains('is-out')).toBe(true);
	});

	it('leaves it empty, closes the calendar and gives the focus back to the field', () => {
		const state = draw({ id: 'day', value: '2026-12-22', optional: 'opcional', clearLabel: 'Quitar' });
		button().click();
		flushSync();
		expect(clear()!.getAttribute('aria-label')).toBe('Quitar');
		clear()!.click();
		flushSync();
		expect([state.value, native().value, text(button())]).toEqual([null, '', 'Elige un día']);
		expect(button().getAttribute('aria-expanded')).toBe('false');
		expect(document.activeElement).toBe(button());
	});
});

describe('a DatePicker in a group that is off', () => {
	it('says nothing wrong of its day when the form is sent, as Field does', () => {
		const form = document.createElement('form');
		form.innerHTML = '<fieldset disabled></fieldset>';
		document.body.append(form);
		draw({ id: 'day', min: '2027-01-01', value: '2026-01-01', invalidText: () => 'Muy pronto.' }, DatePicker, form.firstElementChild!);
		form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect([status(), button().classList.contains('is-error')]).toEqual(['', false]);
	});
});

describe('a year of five digits in a DatePicker', () => {
	it('is no day: it is not shown nor sent, and one that is typed leaves it empty', () => {
		const state = draw({ id: 'day', value: '12345-01-01', name: 'day' });
		expect([text(button()), native().value]).toEqual(['Elige un día', '']);
		// jsdom takes no year of five digits in a date, and a browser does
		const field = native();
		field.type = 'text';
		field.value = '12345-01-01';
		field.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		expect([state.value, field.value]).toEqual([null, '']);
	});
});

describe('what the browser hears of a day a DatePicker cannot take', () => {
	it('is what the product says of it, and if it says nothing, a text it can change', () => {
		const heard = (props: object) => {
			draw({ id: 'day', value: '2026-12-09', min: '2026-12-10', ...props });
			const said = native().validationMessage;
			unmount(mounted.pop()!);
			return said;
		};
		expect(heard({ invalidText: () => 'Muy pronto.' })).toBe('Muy pronto.');
		expect(heard({})).toBe('Revisa esta fecha.');
		expect(heard({ refusedText: 'Check this date.' })).toBe('Check this date.');
	});
});

describe('the limits of a DatePicker', () => {
	it('turn off in its calendar the days that are out of them', () => {
		const state = draw({ id: 'day', value: '2026-12-15', min: '2026-12-10', max: '2026-12-20' });
		button().click();
		flushSync();
		const on = [...document.querySelectorAll<HTMLElement>('[data-day]:not([aria-disabled="true"])')].map((one) => one.dataset.day);
		expect([on.length, on[0], on.at(-1)]).toEqual([11, '2026-12-10', '2026-12-20']);
		document.querySelector<HTMLElement>('[data-day="2026-12-09"]')!.click();
		flushSync();
		expect([state.value, button().getAttribute('aria-expanded')]).toEqual(['2026-12-15', 'true']);
	});
});

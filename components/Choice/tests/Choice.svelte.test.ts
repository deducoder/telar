// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations } from '../../shared/deprecated';
import Choice from '../Choice.svelte';
import ChoiceFormFixture from '../../../tests/browser/fixtures/ChoiceFormFixture.svelte';

let mounted: Record<string, unknown> | undefined;

beforeEach(() => {
	// jsdom has none, and the sheet asks it
	window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

const options = [
	{ value: 'a', label: 'Recoger' },
	{ value: 'b', label: 'A domicilio', detail: 'De 2 a 3 días.' },
	{ value: 'c', label: 'Punto de entrega', detail: 'Sin servicio en tu zona.', disabled: true }
];

/** A Choice as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({ label: 'Entrega', options, value: undefined, help: undefined, error: undefined, submitted: false, ...props });
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted = mount(Choice as never, { target, props: bound as never });
	flushSync();
	return state;
}

const group = () => document.querySelector<HTMLElement>('.t-field > .t-group')!;
const rows = () => [...group().querySelectorAll<HTMLLabelElement>(':scope > label.t-line')];
const inputs = () => rows().map((row) => row.querySelector('input')!);
const status = () => document.querySelector<HTMLElement>('.t-field > .t-field-foot > [role="status"]')!;
const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();
/** What a screen reader reads of the texts the attribute points to. */
const read = (attribute: string) => (group().getAttribute(attribute) ?? '').split(' ').filter(Boolean).map((id) => text(document.getElementById(id))).join(' ');
const tap = (index: number) => {
	rows()[index].click();
	flushSync();
};

describe('Choice where the browser has no matchMedia, as in jsdom', () => {
	it('is drawn while it opens nothing', () => {
		window.matchMedia = undefined as unknown as typeof window.matchMedia;
		draw();
		expect(rows()).toHaveLength(3);
	});
});

describe('Choice of one option', () => {
	it('draws a circle at the end of each option, in one group with its name over it, and its value is a text', () => {
		const seen: unknown[] = [];
		const state = draw({ onchange: (value: unknown) => seen.push(value) });
		expect([group().getAttribute('role'), read('aria-labelledby')]).toEqual(['radiogroup', 'Entrega']);
		expect(document.querySelector('.t-field > .t-label')!.textContent).toBe('Entrega');
		expect(rows().map((row) => row.lastElementChild!.matches('input.t-radio[type="radio"]'))).toEqual([true, true, true]);
		expect(inputs().map((input) => input.checked)).toEqual([false, false, false]);
		tap(1);
		expect([state.value, seen, inputs().map((input) => input.checked)]).toEqual(['b', ['b'], [false, true, false]]);
		tap(0);
		expect([state.value, inputs().map((input) => input.checked)]).toEqual(['a', [true, false, false]]);
	});

	it('shows the name of each option, its detail in a second line when it has one, and off the one that cannot be chosen', () => {
		const state = draw();
		expect(rows().map((row) => text(row.querySelector('span')))).toEqual(['Recoger', 'A domicilio De 2 a 3 días.', 'Punto de entrega Sin servicio en tu zona.']);
		expect(rows().map((row) => text(row.querySelector('span > small')))).toEqual([undefined, 'De 2 a 3 días.', 'Sin servicio en tu zona.']);
		expect(rows().map((row) => row.classList.contains('is-off'))).toEqual([false, false, true]);
		tap(2);
		expect([inputs()[2].disabled, state.value]).toEqual([true, undefined]);
	});

	it('says its help under the group, and a screen reader reads it with the name of the group', () => {
		draw({ help: 'Te avisamos cuando esté listo.' });
		expect(text(status().querySelector('.t-help'))).toBe('Te avisamos cuando esté listo.');
		expect(read('aria-describedby')).toBe('Te avisamos cuando esté listo.');
	});

	it('follows the value that the product puts', () => {
		const state = draw({ value: 'a' });
		state.value = 'b';
		flushSync();
		expect(inputs().map((input) => input.checked)).toEqual([false, true, false]);
		state.value = null;
		flushSync();
		expect(inputs().map((input) => input.checked)).toEqual([false, false, false]);
	});
});

describe('Choice of several options', () => {
	it('draws a square at the end of each option, in a group with its name, and its value is a list in the order of the options', () => {
		const seen: unknown[] = [];
		const state = draw({ multiple: true, value: ['b'], onchange: (value: unknown) => seen.push(value) });
		expect([group().getAttribute('role'), read('aria-labelledby')]).toEqual(['group', 'Entrega']);
		expect(rows().map((row) => row.lastElementChild!.matches('input.t-check[type="checkbox"]'))).toEqual([true, true, true]);
		expect(inputs().map((input) => input.checked)).toEqual([false, true, false]);
		tap(0);
		expect(state.value).toEqual(['a', 'b']);
		tap(1);
		expect([state.value, seen]).toEqual([['a'], [['a', 'b'], ['a']]]);
		tap(0);
		expect(state.value).toEqual([]);
	});

	it('starts with nothing chosen when the product gives no value', () => {
		const state = draw({ multiple: true });
		expect(inputs().map((input) => input.checked)).toEqual([false, false, false]);
		tap(1);
		expect(state.value).toEqual(['b']);
	});

	it('leaves an option that cannot be touched as it came', () => {
		const state = draw({ multiple: true, value: ['c'] });
		tap(2);
		expect([rows()[2].classList.contains('is-off'), state.value]).toEqual([true, ['c']]);
		tap(0);
		expect(state.value).toEqual(['a', 'c']);
	});
});

describe('Choice of several options whose form is reset', () => {
	it('goes back to the list it came with, also when the product changed that same list, and again after another change', async () => {
		document.body.innerHTML = '<form></form>';
		const form = document.querySelector('form')!;
		const state = draw({ multiple: true, value: ['a'] }, form);
		const list = () => state.value as string[];
		const reset = async () => {
			form.reset();
			await new Promise((done) => setTimeout(done, 5));
			flushSync();
		};
		for (const time of ['first', 'second']) {
			list().push('b');
			flushSync();
			expect(inputs().filter((box) => box.checked).map((box) => box.value), time).toEqual(['a', 'b']);
			await reset();
			expect([[...list()], inputs().filter((box) => box.checked).map((box) => box.value)], time).toEqual([['a'], ['a']]);
		}
	});

	it('gives a list of its own each time, to a product that keeps it as it is given', async () => {
		document.body.innerHTML = '<form></form>';
		const form = document.querySelector('form')!;
		let list = ['a'];
		mounted = mount(Choice as never, { target: form, props: { label: 'Entrega', options, multiple: true, get value() { return list; }, set value(next) { list = next; } } as never });
		flushSync();
		for (const time of ['first', 'second']) {
			list.push('b');
			form.reset();
			await new Promise((done) => setTimeout(done, 5));
			expect(list, time).toEqual(['a']);
		}
	});
});

describe('the row that marks every option of a Choice', () => {
	const three = [{ value: 'a', label: 'Identificación' }, { value: 'b', label: 'Comprobante' }, { value: 'c', label: 'Acta' }];
	const first = () => inputs()[0];

	it('goes first, with the text of the product, and only with multiple', () => {
		draw({ options: three, multiple: true, all: 'Todos' });
		expect(rows().map((row) => text(row.querySelector('span')))).toEqual(['Todos', 'Identificación', 'Comprobante', 'Acta']);
		unmount(mounted!);
		draw({ options: three, all: 'Todos' });
		expect(rows()).toHaveLength(3);
	});

	it('marks them all when none or some are marked, and takes them all off when every one is', () => {
		const seen: unknown[] = [];
		const state = draw({ options: three, multiple: true, all: 'Todos', value: ['b'], onchange: (value: unknown) => seen.push(value) });
		tap(0);
		expect([state.value, inputs().map((input) => input.checked)]).toEqual([['a', 'b', 'c'], [true, true, true, true]]);
		tap(0);
		expect([state.value, inputs().map((input) => input.checked)]).toEqual([[], [false, false, false, false]]);
		tap(0);
		expect(state.value).toEqual(['a', 'b', 'c']);
		expect(seen).toEqual([['a', 'b', 'c'], [], ['a', 'b', 'c']]);
	});

	it('is half marked while some are marked and others are not', () => {
		draw({ options: three, multiple: true, all: 'Todos' });
		const mark = () => [first().checked, first().indeterminate];
		expect(mark()).toEqual([false, false]);
		tap(1);
		expect(mark()).toEqual([false, true]);
		tap(2);
		tap(3);
		expect(mark()).toEqual([true, false]);
		tap(2);
		expect(mark()).toEqual([false, true]);
		tap(0);
		expect(mark()).toEqual([true, false]);
	});

	it('counts and changes only the options that can be touched, and is off when none can', () => {
		const state = draw({ options: [...three, { value: 'd', label: 'Contrato', disabled: true }], multiple: true, all: 'Todos', value: ['d'] });
		expect([first().checked, first().indeterminate]).toEqual([false, false]);
		tap(0);
		expect([state.value, first().checked]).toEqual([['a', 'b', 'c', 'd'], true]);
		tap(0);
		expect(state.value).toEqual(['d']);
		state.options = three.map((option) => ({ ...option, disabled: true }));
		state.value = ['a'];
		flushSync();
		expect([first().disabled, first().indeterminate, rows()[0].classList.contains('is-off')]).toEqual([true, true, true]);
	});
});

describe('the row that marks every option, in a form', () => {
	const form = () => document.querySelector<HTMLFormElement>('#form')!;
	/** The group of the form of a product with that row, which came with its last option marked. */
	const page = () => {
		mounted = mount(ChoiceFormFixture, { target: document.body });
		flushSync();
	};
	const first = () => document.querySelector<HTMLInputElement>('#notices input')!;
	const every = () => {
		first().closest('label')!.click();
		flushSync();
	};

	it('is not sent: only the options it marked are', () => {
		page();
		every();
		expect(JSON.parse(document.querySelector('#value')!.textContent!)[1]).toEqual(['mail', 'call', 'visit']);
		expect([...new FormData(form())].map(([name, value]) => `${name}=${value}`)).toEqual(['entrega=pickup', 'avisos=mail', 'avisos=call', 'avisos=visit']);
	});

	it('goes back with its form to the mark of what it came with', async () => {
		page();
		const mark = () => [first().checked, first().indeterminate];
		every();
		expect(mark()).toEqual([true, false]);
		form().reset();
		await vi.waitFor(() => expect(mark()).toEqual([false, true]));
	});
});

describe('the error of a Choice', () => {
	const error = 'Elige cómo lo recibes.';
	const wrong = () => text(status().querySelector('.t-help--error'));
	const looks = () => [group().classList.contains('is-error'), group().getAttribute('aria-invalid'), wrong()];
	const send = () => {
		const form = document.createElement('form');
		form.addEventListener('submit', (event) => event.preventDefault());
		document.body.append(form);
		return { form, now: () => (form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })), flushSync()) };
	};

	it('goes under the group in the place of the help, and a screen reader reads it with the name of the group', () => {
		draw({ error, help: 'Una sola.', submitted: true });
		expect(looks()).toEqual([true, 'true', error]);
		expect([read('aria-labelledby'), read('aria-describedby')]).toEqual(['Entrega', error]);
		expect(inputs().some((input) => input.hasAttribute('aria-invalid'))).toBe(false);
	});

	it('comes out on leaving the whole group or on sending its form, not from one option to the next', () => {
		draw({ error, multiple: true });
		expect(looks()).toEqual([false, null, undefined]);
		inputs()[0].focus();
		inputs()[1].focus();
		flushSync();
		expect(wrong()).toBeUndefined();
		inputs()[1].blur();
		flushSync();
		// A group of squares is not a widget that can be invalid: its description says it
		expect(looks()).toEqual([true, null, error]);
		unmount(mounted!);

		const { form, now } = send();
		draw({ error }, form);
		now();
		expect(wrong()).toBe(error);
	});

	it('goes when an option is chosen, and comes back when its form is sent again or the product says another one', () => {
		const { form, now } = send();
		const state = draw({ error, submitted: true }, form);
		tap(0);
		expect(looks()).toEqual([false, null, undefined]);
		now();
		expect(wrong()).toBe(error);
		tap(1);
		expect(wrong()).toBeUndefined();
		state.error = 'Ya no hay entregas a domicilio.';
		flushSync();
		expect(wrong()).toBe('Ya no hay entregas a domicilio.');
	});

	it('comes back with several when the last one is taken off, and goes with the row that marks them all', () => {
		draw({ error, multiple: true, all: 'Todos', submitted: true });
		const [every, one] = [0, 1];
		tap(one);
		expect(wrong()).toBeUndefined();
		tap(one);
		expect(wrong()).toBe(error);
		tap(every);
		expect(wrong()).toBeUndefined();
	});
});

describe('a Choice of more than six options', () => {
	const many = (count: number) => Array.from({ length: count }, (_, i) => ({ value: `v${i}`, label: `Opción ${i}` }));
	const row = () => group().querySelector<HTMLButtonElement>(':scope > .t-dl > button.t-dl-row[type="button"][aria-haspopup="dialog"]');

	it('is one row from seven options on; six stay in rows, also with the row that marks them all', () => {
		draw({ options: many(6), multiple: true, all: 'Todas' });
		expect([row(), rows().length]).toEqual([null, 7]);
		unmount(mounted!);
		draw({ options: many(7) });
		expect([row() !== null, rows().length]).toEqual([true, 0]);
		expect([group().getAttribute('role'), read('aria-labelledby')]).toEqual(['group', 'Entrega']);
	});

	it('says what is chosen, or what to do while nothing is, with a text of the product when it gives one', () => {
		const state = draw({ options: many(7), placeholder: undefined });
		expect(text(row()!.querySelector('span'))).toBe('Elige una');
		state.placeholder = 'Elige tu estado';
		flushSync();
		expect(text(row()!.querySelector('span'))).toBe('Elige tu estado');
		state.value = 'v3';
		flushSync();
		expect(text(row()!.querySelector('span'))).toBe('Opción 3');
	});

	it('says in two lines which ones are chosen and how many of all, without counting the row that marks them all', () => {
		const state = draw({ options: many(9), multiple: true, all: 'Todas', value: ['v1', 'v4'], count: undefined, summary: undefined });
		const lines = () => [text(row()!.querySelector('span > b')), text(row()!.querySelector('span > small'))];
		expect([row()!.classList.contains('t-dl-row--2'), ...lines()]).toEqual([true, 'Opción 1, Opción 4', '2 de 9']);
		state.count = (chosen: number, total: number) => `${chosen}/${total}`;
		state.summary = (chosen: { label: string }[]) => chosen.map((one) => one.label).join(' y ');
		flushSync();
		expect(lines()).toEqual(['Opción 1 y Opción 4', '2/9']);
	});

	it('says once in development to use Select when only one can be chosen, and goes on working', () => {
		forgetDeprecations();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		try {
			for (const props of [{ options: many(6) }, { options: many(7), multiple: true }, { options: many(7).map((one) => ({ ...one, fields: createRawSnippet(() => ({ render: () => '<input>' })) })) }]) {
				draw(props);
				unmount(mounted!);
			}
			expect(warn).not.toHaveBeenCalled();
			draw({ options: many(7), value: 'v3' });
			expect(text(row()!.querySelector('span'))).toBe('Opción 3');
			unmount(mounted!);
			draw({ options: many(9) });
			expect(warn.mock.calls).toEqual([['Choice: the row that opens more than six options to choose one is deprecated, use `Select`; it is removed in v0.17.0.']]);
		} finally {
			warn.mockRestore();
		}
	});
});

describe('Choice whose options have fields of their own', () => {
	const field = (name: string) => createRawSnippet(() => ({ render: () => `<input name="${name}">` }));
	const paid = [
		{ value: 'card', label: 'Tarjeta', fields: field('numero') },
		{ value: 'transfer', label: 'Transferencia', fields: field('clabe') },
		{ value: 'cash', label: 'Efectivo' }
	];
	const fields = () => [...group().querySelectorAll<HTMLFieldSetElement>(':scope > .t-line-fields > fieldset')];

	it('draws them right after its row, named as it, and only the ones of what is chosen can be written and sent', () => {
		const state = draw({ options: paid, value: 'card' });
		expect(fields().map((one) => [text(one.parentElement!.previousElementSibling!.querySelector('span')), one.getAttribute('aria-label'), one.disabled])).toEqual([['Tarjeta', 'Tarjeta', false], ['Transferencia', 'Transferencia', true]]);
		tap(1);
		expect(fields().map((one) => one.disabled)).toEqual([true, false]);
		state.value = 'cash';
		flushSync();
		expect(fields().map((one) => one.disabled)).toEqual([true, true]);
	});

	it('opens the ones of each option that is marked when several can be', () => {
		draw({ options: paid, multiple: true, value: [] });
		tap(0);
		tap(1);
		expect(fields().map((one) => one.disabled)).toEqual([false, false]);
		tap(0);
		expect(fields().map((one) => one.disabled)).toEqual([true, false]);
	});

	it('does not send the ones of an option that is chosen and cannot be touched, as the option itself', () => {
		draw({ options: [{ ...paid[0], disabled: true }, paid[1]], value: 'card' });
		expect(fields()[0].disabled).toBe(true);
	});

	it('never folds into a row that opens a sheet, however many options it has', () => {
		const many = Array.from({ length: 7 }, (_, at) => ({ value: `v${at}`, label: `Opción ${at}` }));
		draw({ options: [...many.slice(0, 6), { ...many[6], fields: field('otra') }] });
		expect([rows().length, group().querySelector('button')]).toEqual([7, null]);
	});
});

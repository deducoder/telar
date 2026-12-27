// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import { forgetDeprecations } from '../../shared/deprecated';
import RangeField from '../RangeField.svelte';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	const state = $state({ start: '09:00', end: '08:00', submitted: false, invalid: undefined as string | undefined, ...props });
	cmp = mount(RangeField, {
		target: document.body,
		props: {
			type: 'time',
			startLabel: 'From',
			endLabel: 'To',
			separator: 'to',
			error: 'The end must come after the start',
			...props,
			get start() {
				return state.start as string;
			},
			set start(v: string) {
				state.start = v;
			},
			get end() {
				return state.end as string;
			},
			set end(v: string) {
				state.end = v;
			},
			get submitted() {
				return state.submitted as boolean;
			},
			get invalid() {
				return state.invalid;
			}
		} as never
	});
	flushSync();
	return state;
}

/** What a person reaches in each box: the field of the browser, or what a picker draws in its place. */
const inputs = () => [...document.querySelectorAll('.t-range > div')].map((box) => box.querySelector<HTMLInputElement>('input:not([type="hidden"], [aria-hidden]), button.t-date')!);
const help = () => document.querySelectorAll('.t-help--error');
/** What a picker opens gives the focus back in another turn, so a box waits one to know that it was left. */
const turn = () => new Promise((done) => setTimeout(done, 5)).then(() => flushSync());
const leave = async (i: number) => {
	inputs()[i].focus();
	inputs()[i].blur();
	await turn();
};
/** What names a control: its own `aria-label` or its label. */
const nameOf = (control: HTMLInputElement) => control.getAttribute('aria-label') ?? control.labels?.[0]?.textContent;
/** Writes over all there is in a box. */
const write = (i: number, text: string) => {
	inputs()[i].focus();
	inputs()[i].value = text;
	inputs()[i].dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' }));
	flushSync();
};
const says = () => document.querySelector('[role="status"]')!.textContent;

describe('RangeField', () => {
	it('draws two fields and the separator the product gives, each with its label', async () => {
		render();
		const r = document.querySelector('.t-range')!;
		expect(r.querySelectorAll('.t-affix')).toHaveLength(2);
		expect(r.querySelector(':scope > span')!.textContent).toBe('to');
		expect(inputs().map(nameOf)).toEqual(['From', 'To']);
	});

	it('shows no error before the second field is left', async () => {
		render();
		await leave(0);
		expect(help()).toHaveLength(0);
	});

	it('shows one error under both fields when the end is before the start', async () => {
		render();
		await leave(1);
		expect(help()).toHaveLength(1);
		expect(help()[0].textContent).toContain('The end must come after the start');
		expect(inputs().every((i) => i.classList.contains('is-error'))).toBe(true);
		const id = help()[0].closest('[role="status"]')!.id;
		expect(inputs().every((i) => i.getAttribute('aria-describedby') === id)).toBe(true);
		expect(inputs().every((i) => i.getAttribute('aria-invalid') === 'true')).toBe(true);
	});

	it('accepts an end equal to the start, of any type, when the second field is left and when the form is sent', async () => {
		for (const [type, value] of [['time', '09:00'], ['date', '2026-12-01'], ['number', 5]]) {
			const s = render({ start: value, end: value, type });
			await leave(1);
			expect(help(), type).toHaveLength(0);
			s.submitted = true;
			flushSync();
			expect(help(), type).toHaveLength(0);
			expect(inputs().some((i) => i.getAttribute('aria-invalid') === 'true'), type).toBe(false);
			unmount(cmp!);
			cmp = undefined;
			document.body.innerHTML = '';
		}
	});

	it('shows no error for a valid range', async () => {
		render({ start: '09:00', end: '18:00' });
		await leave(1);
		expect(help()).toHaveLength(0);
		expect(inputs().some((i) => i.classList.contains('is-error'))).toBe(false);
	});

	it('shows the error when the product submits, even if the field was never left', async () => {
		const s = render();
		expect(help()).toHaveLength(0);
		s.submitted = true;
		flushSync();
		expect(help()).toHaveLength(1);
	});

	it('compares numbers as numbers', async () => {
		render({ start: 9, end: 10, type: 'number' });
		await leave(1);
		expect(help()).toHaveLength(0);
	});

	it('shows the same error for dates when the end is before the start', async () => {
		render({ start: '2026-12-31', end: '2026-12-01', type: 'date' });
		await leave(1);
		// What the form sends is always the field of the browser, under the calendar of Telar
		expect(document.querySelectorAll('.t-range input[type="date"]')).toHaveLength(2);
		expect(help()).toHaveLength(1);
		expect(help()[0].textContent).toContain('The end must come after the start');
		expect(inputs().every((i) => i.classList.contains('is-error'))).toBe(true);
		expect([...document.querySelectorAll('.t-range input')].every((i) => i.getAttribute('aria-invalid') === 'true')).toBe(true);
	});

	it('takes an amount: numbers without an icon, with the error when the end is smaller', async () => {
		render({ start: 10, end: 5, type: 'number' });
		expect(document.querySelector('.t-range .t-ico')).toBeNull();
		await leave(1);
		expect(help()).toHaveLength(1);
	});

	it('clears the error once the range is fixed', async () => {
		const s = render();
		await leave(1);
		expect(help()).toHaveLength(1);
		s.end = '10:00';
		flushSync();
		expect(help()).toHaveLength(0);
	});

	it('does not judge a range with an empty field', async () => {
		render({ start: '09:00', end: '' });
		await leave(1);
		expect(help()).toHaveLength(0);
	});
});

describe('RangeField marked wrong by the product', () => {
	const OVERLAP = 'Se encima con el turno de 10:00 a 14:00';

	it('turns both fields red and puts the message of the product in one line under them', async () => {
		render({ start: '09:00', end: '11:00', invalid: OVERLAP });
		expect(inputs().map((i) => i.classList.contains('is-error'))).toEqual([true, true]);
		expect(inputs().map((i) => i.getAttribute('aria-invalid'))).toEqual(['true', 'true']);
		expect(help()).toHaveLength(1);
		expect(help()[0].textContent).toBe(OVERLAP);
		expect(inputs().map((i) => i.getAttribute('aria-describedby'))).toEqual([help()[0].parentElement!.id, help()[0].parentElement!.id]);
	});

	it('says the message of the product when the range is also inverted', async () => {
		render({ start: '09:00', end: '08:00', invalid: OVERLAP, submitted: true });
		expect(help()).toHaveLength(1);
		expect(help()[0].textContent).toBe(OVERLAP);
	});

	it('goes back to normal when the product stops marking it', async () => {
		const state = render({ start: '09:00', end: '11:00', invalid: OVERLAP });
		state.invalid = undefined;
		flushSync();
		expect(inputs().map((i) => i.classList.contains('is-error'))).toEqual([false, false]);
		expect(inputs().map((i) => i.getAttribute('aria-invalid'))).toEqual([null, null]);
		expect(help()).toHaveLength(0);
	});

});

describe('RangeField in a form', () => {
	it('sends two numbers without their format, and nothing while it is disabled', () => {
		const form = document.createElement('form');
		document.body.append(form);
		const draw = (disabled: boolean) => mount(RangeField, { target: form, props: { type: 'money', startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', start: 1500, end: 2000.5, startName: 'desde', endName: 'hasta', disabled } });
		cmp = draw(false);
		expect([...new FormData(form)]).toEqual([['desde', '1500'], ['hasta', '2000.5']]);
		unmount(cmp);
		cmp = draw(true);
		expect([...new FormData(form)]).toEqual([]);
		expect(inputs().every((one) => one.disabled)).toBe(true);
	});

	it('sends the start and the end with their names in the form that holds it', async () => {
		const form = document.createElement('form');
		document.body.append(form);
		cmp = mount(RangeField, { target: form, props: { type: 'time', startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', start: '09:00', end: '11:00', startName: 'desde', endName: 'hasta' } });
		const data = new FormData(form);
		expect([data.get('desde'), data.get('hasta')]).toEqual(['09:00', '11:00']);
	});
});

describe('RangeField of numbers', () => {
	it.each([
		['number', '1,000', '12,500', undefined],
		['money', '1,000.00', '12,500.00', '$'],
		['percent', '1,000', '12,500', '%']
	])('gives each box of %s its format and its sign', async (type, from, to, sign) => {
		render({ type, start: 1000, end: 12500 });
		expect(inputs().map((one) => [one.type, one.value])).toEqual([['text', from], ['text', to]]);
		expect([...document.querySelectorAll('.pre, .suf')].map((one) => one.textContent)).toEqual(sign ? [sign, sign] : []);
	});

	it('writes the format when a box is left, and gives the product a number, or null once it is emptied', async () => {
		const state = render({ type: 'number', start: 1, end: null });
		write(1, '12500');
		expect(inputs()[1].value).toBe('12500');
		await leave(1);
		expect([inputs()[1].value, state.end]).toEqual(['12,500', 12500]);
		write(1, '');
		expect(state.end).toBeNull();
	});

	it('says once what a box alone does not take, only marks that box and does not change its number', async () => {
		const state = render({ type: 'number', start: 1, end: 5, min: 0, max: 20, invalidText: (why: string) => `Fuera: ${why}` });
		write(1, '30');
		await leave(1);
		expect(help()).toHaveLength(1);
		expect(says()).toBe('Fuera: max');
		expect(inputs().map((one) => one.getAttribute('aria-invalid'))).toEqual([null, 'true']);
		expect([inputs()[1].value, state.end]).toEqual(['30', 30]);
		write(0, '-1');
		await leave(0);
		// The minus sign does not go in where nothing is under zero
		expect(state.start).toBe(1);
	});
});

describe('RangeField with its name', () => {
	const props = { type: 'number', start: 1, end: 5, label: 'Habitantes', help: 'Los de la ciudad.', optional: 'opcional' };

	it('says its name, its help and its error once for the two boxes, and names each box', async () => {
		const state = render(props);
		const group = document.querySelector('[role="group"]')!;
		expect(document.getElementById(group.getAttribute('aria-labelledby')!)!.textContent).toBe('Habitantes (opcional)');
		expect(document.querySelectorAll('.t-label:not(.t-vh)')).toHaveLength(1);
		expect(document.querySelectorAll('[role="status"]')).toHaveLength(1);
		expect(inputs().map(nameOf)).toEqual(['From', 'To']);
		const described = () => inputs().map((one) => document.getElementById(one.getAttribute('aria-describedby')!)!.textContent);
		expect(described()).toEqual(['Los de la ciudad.', 'Los de la ciudad.']);
		state.end = 0;
		state.submitted = true;
		flushSync();
		expect(described()).toEqual(['The end must come after the start', 'The end must come after the start']);
		expect(document.querySelectorAll('.t-help')).toHaveLength(1);
	});

	it('warns of nothing with its name and its type', () => {
		forgetDeprecations();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		render({ type: 'money', start: 1, end: 2, label: 'Precio' });
		expect(warn).not.toHaveBeenCalled();
		warn.mockRestore();
	});

	it('takes the name that the product draws', () => {
		render({ type: 'number', start: 1, end: 5, labelledby: 'mine' });
		expect(document.querySelector('[role="group"]')!.getAttribute('aria-labelledby')).toBe('mine');
		expect(document.querySelector('.t-field')).toBeNull();
	});
});

describe('RangeField of dates', () => {
	it('asks for each day with its icon and says it short, with the calendar of Telar', () => {
		render({ type: 'date', start: '2026-12-14', end: '2026-12-18' });
		expect(document.querySelectorAll('.t-range .t-affix > .t-ico')).toHaveLength(2);
		expect(inputs().map((one) => one.textContent)).toEqual(['14 dic 2026', '18 dic 2026']);
		expect(inputs().map((one) => [one.getAttribute('aria-haspopup'), one.labels![0].textContent])).toEqual([['dialog', 'From'], ['dialog', 'To']]);
	});

	it('marks both boxes when the end is before the start, and only one for a day out of its limits', async () => {
		const state = render({ type: 'date', start: '2026-12-14', end: '2026-12-10', min: '2026-12-05', max: '2026-12-20', invalidText: (why: string) => `Fuera: ${why}` });
		await leave(1);
		expect(says()).toBe('The end must come after the start');
		expect(inputs().map((one) => one.classList.contains('is-error'))).toEqual([true, true]);
		state.end = '2026-12-25';
		flushSync();
		await leave(1);
		expect(says()).toBe('Fuera: max');
		expect(inputs().map((one) => one.classList.contains('is-error'))).toEqual([false, true]);
	});

	it('gives an empty text for a box that is emptied, with the button of an optional one', () => {
		const state = render({ type: 'date', start: '2026-12-14', end: '2026-12-18', optional: 'opcional' });
		document.querySelectorAll<HTMLButtonElement>('.t-fieldbtn')[1].click();
		flushSync();
		expect([state.start, state.end]).toEqual(['2026-12-14', '']);
	});
});

describe('RangeField of times', () => {
	it('asks for each time with its icon and the panel of Telar, in 12 hours too', () => {
		const state = render({ type: 'time', start: '09:00', end: '13:00', hourCycle: 12 });
		expect(document.querySelectorAll('.t-range .t-affix > .t-ico')).toHaveLength(2);
		expect(inputs().map((one) => [one.getAttribute('role'), one.value])).toEqual([['combobox', '9:00 am'], ['combobox', '1:00 pm']]);
		expect([state.start, state.end]).toEqual(['09:00', '13:00']);
	});

	it('is wrong with the end before the start, also between limits that cross midnight, and says so in development', async () => {
		forgetDeprecations();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		render({ type: 'time', start: '19:00', end: '01:00', min: '18:00', max: '02:00', label: 'Turno' });
		expect(says()).toBe('');
		await leave(1);
		expect(says()).toBe('The end must come after the start');
		expect(inputs().map((one) => one.getAttribute('aria-invalid'))).toEqual(['true', 'true']);
		expect(warn.mock.calls.flat().join()).toContain('does not cross midnight');
		warn.mockRestore();
	});

	it('takes its step and its limits in both boxes, and keeps what it does not take as it was written', async () => {
		const state = render({ type: 'time', start: '09:00', end: '13:00', step: 15, max: '18:00', invalidText: (why: string) => `Fuera: ${why}` });
		write(0, '9:07');
		await leave(0);
		expect([says(), inputs()[0].value, state.start]).toEqual(['Fuera: step', '9:07', '09:00']);
		write(0, '9:15');
		await leave(0);
		write(1, '19:00');
		await leave(1);
		expect([says(), inputs()[1].value, state.end]).toEqual(['Fuera: max', '19:00', '13:00']);
	});
});

describe('RangeField of quantities', () => {
	const quantity = { type: 'quantity', decreaseLabel: 'Menos', increaseLabel: 'Más', min: 1, max: 20, invalidText: (why: string) => `Fuera: ${why}` };
	const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('.t-stepper--field button')];
	/** Less and more of the start, and less and more of the end: which ones are off. */
	const off = () => buttons().map((one) => one.disabled);
	const press = (i: number) => {
		buttons()[i].click();
		flushSync();
	};

	it('turns off the button that would take the start over the end, or a number out of its limits', () => {
		const state = render({ ...quantity, start: 1, end: 3 });
		expect(off()).toEqual([true, false, false, false]);
		press(1);
		press(1);
		expect([state.start, state.end]).toEqual([3, 3]);
		expect(off()).toEqual([false, true, true, false]);
		state.end = 20;
		flushSync();
		expect(off()).toEqual([false, false, false, true]);
	});

	it('never steps over the other end, with steps longer than one', () => {
		const state = render({ ...quantity, start: 7, end: 12, step: 10 });
		press(1);
		expect(state.start).toBe(10);
		press(1);
		expect(state.start).toBe(12);
		expect(off()[1]).toBe(true);
	});

	it('says a number out of its limits when its box is left, and does not change it', async () => {
		const state = render({ ...quantity, start: 2, end: 8 });
		write(1, '30');
		expect(says()).toBe('');
		await leave(1);
		expect([says(), inputs()[1].value, state.end]).toEqual(['Fuera: max', '30', 8]);
		expect([...document.querySelectorAll('.t-stepper--field')].map((one) => one.classList.contains('is-error'))).toEqual([false, true]);
		write(1, 'ocho');
		await leave(1);
		expect(says()).toBe('Fuera: format');
	});

	it('marks both boxes when the start is written over the end, and lets it come down one by one', async () => {
		const state = render({ ...quantity, start: 2, end: 8 });
		write(0, '10');
		await leave(0);
		expect(says()).toBe('The end must come after the start');
		expect(inputs().map((one) => one.getAttribute('aria-invalid'))).toEqual(['true', 'true']);
		expect(off()).toEqual([false, true, true, false]);
		press(0);
		expect(state.start).toBe(9);
		press(0);
		expect([state.start, says()]).toEqual([8, '']);
	});

	it('sends its two numbers, and none of them while it is disabled, when nothing can be pressed', () => {
		const form = document.createElement('form');
		document.body.append(form);
		const draw = (disabled: boolean) => (cmp = mount(RangeField, { target: form, props: { ...quantity, startLabel: 'Mínimo', endLabel: 'Máximo', separator: 'a', error: 'x', start: 2, end: 8, startName: 'desde', endName: 'hasta', disabled } as never }));
		draw(false);
		expect([...new FormData(form)]).toEqual([['desde', '2'], ['hasta', '8']]);
		unmount(cmp!);
		draw(true);
		expect([...new FormData(form)]).toEqual([]);
		expect([off(), inputs().map((one) => one.disabled)]).toEqual([[true, true, true, true], [true, true]]);
	});

	it('shows the least number in a box without one, and asks for it in development', () => {
		forgetDeprecations();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		render({ ...quantity, start: undefined, end: 8, min: 3 });
		expect(inputs().map((one) => one.value)).toEqual(['3', '8']);
		expect(warn.mock.calls.flat().join()).toContain('needs a number in `start` and in `end`');
		warn.mockRestore();
	});
});

describe('RangeField with its end before its start', () => {
	const MESSAGE = 'The end must come after the start';
	const ends: Record<string, [unknown, unknown]> = { quantity: [9, 4], number: [900, 40], money: [900, 40], percent: [25, 5], date: ['2026-12-18', '2026-12-14'], time: ['18:00', '09:00'] };
	const wrong = () => [...document.querySelectorAll('.t-range > div')].map((box) => !!box.querySelector('.is-error'));

	it.each(Object.entries(ends))('says it once and marks both boxes of a %s, once it is left or sent, and not of one with two equal ends', async (type, [start, end]) => {
		const state = render({ type, start, end, decreaseLabel: 'Menos', increaseLabel: 'Más' });
		expect([says(), wrong()]).toEqual(['', [false, false]]);
		await leave(1);
		expect([says(), wrong()]).toEqual([MESSAGE, [true, true]]);
		expect(document.querySelectorAll('.t-help--error')).toHaveLength(1);
		state.end = start as string;
		flushSync();
		expect([says(), wrong()]).toEqual(['', [false, false]]);
		state.submitted = true;
		state.end = end as string;
		flushSync();
		expect([says(), wrong()]).toEqual([MESSAGE, [true, true]]);
	});

	it('says it when the start that was changed is left, and not while it is written', async () => {
		render({ type: 'number', start: 1, end: 5 });
		write(0, '10');
		expect(says()).toBe('');
		await leave(0);
		expect(says()).toBe(MESSAGE);
	});

	it('waits for the end to be left again when another one is written', async () => {
		render({ type: 'number', start: 5, end: 9 });
		await leave(1);
		write(1, '1');
		// On the way to 12
		expect(says()).toBe('');
		write(1, '12');
		await leave(1);
		expect(says()).toBe('');
	});

	it('says it when its form is sent, and starts over when the form is reset', async () => {
		const form = document.createElement('form');
		form.id = 'late';
		document.body.append(form);
		render({ type: 'number', start: 5, end: 2, form: 'late' });
		form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect(says()).toBe(MESSAGE);
		form.dispatchEvent(new Event('reset', { bubbles: true }));
		await turn();
		expect(says()).toBe('');
	});

	it('says it with Enter, which leaves nothing', async () => {
		render({ type: 'number', start: 5, end: 2 });
		inputs()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
		await turn();
		expect(says()).toBe(MESSAGE);
	});

	it('says first what the product found, then what a box does not take, and then the period', async () => {
		const state = render({ type: 'number', start: 50, end: 2, max: 20, invalidText: () => 'Hasta 20.', submitted: true });
		expect([says(), wrong()]).toEqual(['Hasta 20.', [true, false]]);
		state.invalid = 'Se encima con otro.';
		flushSync();
		expect([says(), wrong()]).toEqual(['Se encima con otro.', [true, true]]);
		state.invalid = undefined;
		state.start = 10;
		flushSync();
		expect([says(), wrong()]).toEqual([MESSAGE, [true, true]]);
	});
});

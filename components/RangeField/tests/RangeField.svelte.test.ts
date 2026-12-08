// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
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
	return state;
}

const inputs = () => [...document.querySelectorAll<HTMLInputElement>('input')];
const help = () => document.querySelectorAll('.t-help--error');
const leave = (i: number) => {
	inputs()[i].focus();
	inputs()[i].blur();
	flushSync();
};

describe('RangeField', () => {
	it('draws two fields and the separator the product gives, each with its label', () => {
		render();
		const r = document.querySelector('.t-range')!;
		expect(r.querySelectorAll('.t-affix')).toHaveLength(2);
		expect(r.querySelector(':scope > span')!.textContent).toBe('to');
		expect(inputs().map((i) => i.getAttribute('aria-label'))).toEqual(['From', 'To']);
	});

	it('shows no error before the second field is left', () => {
		render();
		leave(0);
		expect(help()).toHaveLength(0);
	});

	it('shows one error under both fields when the end is before the start', () => {
		render();
		leave(1);
		expect(help()).toHaveLength(1);
		expect(help()[0].textContent).toContain('The end must come after the start');
		expect(inputs().every((i) => i.classList.contains('is-error'))).toBe(true);
		const id = help()[0].id;
		expect(inputs().every((i) => i.getAttribute('aria-describedby') === id)).toBe(true);
		expect(inputs().every((i) => i.getAttribute('aria-invalid') === 'true')).toBe(true);
	});

	it('accepts an end equal to the start, of any type, when the second field is left and when the form is sent', () => {
		for (const [type, value] of [['time', '09:00'], ['date', '2026-12-01'], ['number', '5']]) {
			const s = render({ start: value, end: value, type });
			leave(1);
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

	it('shows no error for a valid range', () => {
		render({ start: '09:00', end: '18:00' });
		leave(1);
		expect(help()).toHaveLength(0);
		expect(inputs().some((i) => i.classList.contains('is-error'))).toBe(false);
	});

	it('shows the error when the product submits, even if the field was never left', () => {
		const s = render();
		expect(help()).toHaveLength(0);
		s.submitted = true;
		flushSync();
		expect(help()).toHaveLength(1);
	});

	it('compares numbers as numbers', () => {
		render({ start: '9', end: '10', type: 'number' });
		leave(1);
		expect(help()).toHaveLength(0);
	});

	it('shows the same error for dates when the end is before the start', () => {
		render({ start: '2026-12-31', end: '2026-12-01', type: 'date' });
		leave(1);
		expect(inputs().map((i) => i.type)).toEqual(['date', 'date']);
		expect(help()).toHaveLength(1);
		expect(help()[0].textContent).toContain('The end must come after the start');
		expect(inputs().every((i) => i.getAttribute('aria-invalid') === 'true')).toBe(true);
	});

	it('takes an amount: numbers without an icon, with the error when the end is smaller', () => {
		render({ start: '10', end: '5', type: 'number' });
		expect(document.querySelector('.t-range .t-ico')).toBeNull();
		leave(1);
		expect(help()).toHaveLength(1);
	});

	it('clears the error once the range is fixed', () => {
		const s = render();
		leave(1);
		expect(help()).toHaveLength(1);
		s.end = '10:00';
		flushSync();
		expect(help()).toHaveLength(0);
	});

	it('does not judge a range with an empty field', () => {
		render({ start: '09:00', end: '' });
		leave(1);
		expect(help()).toHaveLength(0);
	});
});

describe('RangeField marked wrong by the product', () => {
	const OVERLAP = 'Se encima con el turno de 10:00 a 14:00';

	it('turns both fields red and puts the message of the product in one line under them', () => {
		render({ start: '09:00', end: '11:00', invalid: OVERLAP });
		expect(inputs().map((i) => i.classList.contains('is-error'))).toEqual([true, true]);
		expect(inputs().map((i) => i.getAttribute('aria-invalid'))).toEqual(['true', 'true']);
		expect(help()).toHaveLength(1);
		expect(help()[0].textContent).toBe(OVERLAP);
		expect(inputs().map((i) => i.getAttribute('aria-describedby'))).toEqual([help()[0].id, help()[0].id]);
	});

	it('says the message of the product when the range is also inverted', () => {
		render({ start: '09:00', end: '08:00', invalid: OVERLAP, submitted: true });
		expect(help()).toHaveLength(1);
		expect(help()[0].textContent).toBe(OVERLAP);
	});

	it('goes back to normal when the product stops marking it', () => {
		const state = render({ start: '09:00', end: '11:00', invalid: OVERLAP });
		state.invalid = undefined;
		flushSync();
		expect(inputs().map((i) => i.classList.contains('is-error'))).toEqual([false, false]);
		expect(inputs().map((i) => i.getAttribute('aria-invalid'))).toEqual([null, null]);
		expect(help()).toHaveLength(0);
	});

});

describe('RangeField in a form', () => {
	it('sends the start and the end with their names in the form that holds it', () => {
		const form = document.createElement('form');
		document.body.append(form);
		cmp = mount(RangeField, { target: form, props: { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', start: '09:00', end: '11:00', startName: 'desde', endName: 'hasta' } });
		const data = new FormData(form);
		expect([data.get('desde'), data.get('hasta')]).toEqual(['09:00', '11:00']);
	});
});

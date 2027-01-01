// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import RangeField from '../RangeField.svelte';
import RangeTypesFixture from '../../../tests/browser/fixtures/RangeTypesFixture.svelte';

let mounted: Record<string, unknown> | undefined;
const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
const warnings = () => warn.mock.calls.map(([text]) => text as string);
beforeEach(() => {
	forgetDeprecations();
	warn.mockClear();
});
afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

const texts = { label: 'Periodo', startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'Al revés.' };
const names = { startName: 'desde', endName: 'hasta' };
const buttons = { decreaseLabel: 'Menos', increaseLabel: 'Más' };
function draw(props: Record<string, unknown>, target: HTMLElement = document.body) {
	mounted = mount(RangeField as never, { target, props: { ...texts, ...props } as never });
	flushSync();
}
const boxes = () => [...document.querySelectorAll('.t-range > div')];
/** What a person reaches in each box. */
const reached = () => boxes().map((box) => box.querySelector<HTMLInputElement>('input:not([type="hidden"], [aria-hidden]), button.t-date')!);
const says = () => document.querySelector('[role="status"]')!.textContent;
const all = (selector: string) => [...document.querySelectorAll(selector)].map((one) => one.textContent!.trim());
const labels = () => [...document.querySelectorAll('button')].map((one) => one.getAttribute('aria-label'));

/** Two ends of each type, as a product gives them, and what its form sends. */
const ends: [string, unknown, unknown, [string, string]][] = [
	['quantity', 2, 8, ['2', '8']],
	['number', 1000, 12500, ['1000', '12500']],
	['money', 150, 900.5, ['150', '900.5']],
	['percent', 10, 25, ['10', '25']],
	['date', '2026-12-14', '2026-12-18', ['2026-12-14', '2026-12-18']],
	['time', '09:00', '13:00', ['09:00', '13:00']]
];

describe.each(ends)('the two boxes of a %s', (type, start, end, [from, to]) => {
	it('are named by their own label, and the group by the name of the period', () => {
		draw({ type, start, end, ...buttons });
		expect(reached().map((one) => [...one.labels!].map((label) => label.textContent))).toEqual([['Desde'], ['Hasta']]);
		// A day is heard after the name of its box
		const named = reached().map((one) => (one.getAttribute('aria-labelledby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)!.textContent));
		expect(named).toEqual(type === 'date' ? [['Desde', '14 dic 2026'], ['Hasta', '18 dic 2026']] : [[], []]);
		expect(document.getElementById(document.querySelector('[role="group"]')!.getAttribute('aria-labelledby')!)!.textContent).toBe('Periodo');
	});

	it('go with the form that holds them, or with the one of `form`, and not while they are off', () => {
		const form = document.createElement('form');
		form.id = 'far';
		document.body.append(form);
		const sent = () => [...new FormData(form)];
		draw({ type, start, end, ...names, ...buttons }, form);
		expect(sent()).toEqual([['desde', from], ['hasta', to]]);
		unmount(mounted!);
		draw({ type, start, end, ...names, ...buttons, form: 'far' });
		expect(sent()).toEqual([['desde', from], ['hasta', to]]);
		unmount(mounted!);
		draw({ type, start, end, ...names, ...buttons, form: 'far', disabled: true });
		expect(sent()).toEqual([]);
		expect(reached().map((one) => one.disabled)).toEqual([true, true]);
	});
});

// A quantity is never empty
describe('a required period', () => {
	it.each(ends.filter(([type]) => type !== 'quantity'))('requires both boxes of a %s, in what the browser checks before it sends them', (type, start, end) => {
		draw({ type, start, end, required: true });
		const checked = boxes().map((box) => box.querySelector<HTMLInputElement>('input:not([type="hidden"])')!);
		expect(checked.map((one) => one.required)).toEqual([true, true]);
	});
});

describe('the limits of both boxes', () => {
	const invalidText = (why: string) => `Fuera: ${why}`;
	it.each([
		['number', 0, 5, { min: 1 }, 'min', 0],
		['money', 50, 900, { min: 100 }, 'min', 0],
		['money', 150, 900, { max: 500 }, 'max', 1],
		['percent', 10, 120, { max: 100 }, 'max', 1],
		['percent', -5, 25, { min: 0 }, 'min', 0],
		['date', '2026-12-01', '2026-12-18', { min: '2026-12-05' }, 'min', 0],
		['date', '2026-12-14', '2026-12-28', { max: '2026-12-20' }, 'max', 1],
		['time', '07:00', '13:00', { min: '08:00' }, 'min', 0],
		['time', '09:00', '19:00', { max: '18:00' }, 'max', 1]
	])('say of a %s from %s to %s with %o that one box is out, and only that one', (type, start, end, limits, why, wrong) => {
		draw({ type, start, end, ...limits, invalidText, submitted: true });
		expect(says()).toBe(`Fuera: ${why}`);
		expect(boxes().map((box) => !!box.querySelector('.is-error'))).toEqual([wrong === 0, wrong === 1]);
	});

	it('only draw the border of the box when the product has no words for it, and leave the help', () => {
		draw({ type: 'number', start: 5, end: 30, max: 20, help: 'Hasta 20.', submitted: true });
		expect(boxes().map((box) => !!box.querySelector('.is-error'))).toEqual([false, true]);
		expect(says()).toBe('Hasta 20.');
		expect(document.querySelectorAll('.t-help--error')).toHaveLength(0);
	});
});

describe('a range that is off', () => {
	it.each(ends)('says nothing of a %s that nobody can correct, also when its form is sent', (type, start, end) => {
		const form = document.createElement('form');
		document.body.append(form);
		draw({ type, start: end, end: start, disabled: true, submitted: true, ...buttons }, form);
		form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect([says(), document.querySelectorAll('.is-error').length]).toEqual(['', 0]);
	});
});

describe('what RangeField hands to the piece of its datum', () => {
	const day = { type: 'date', start: '2026-12-14', end: '2026-12-18' };
	const time = { type: 'time', start: '09:00', end: '13:00' };
	const open = () => {
		const [first] = reached();
		first.focus();
		first.click();
		flushSync();
	};
	it.each<[string, Record<string, unknown>, () => unknown, unknown]>([
		['decimals', { type: 'number', start: 1.5, end: 2, decimals: 1 }, () => reached().map((one) => one.inputMode || one.getAttribute('inputmode')), ['decimal', 'decimal']],
		['currency', { type: 'money', start: 1, end: 2, currency: 'EUR' }, () => all('.pre'), ['€', '€']],
		['showCurrency', { type: 'money', start: 1, end: 2, showCurrency: true }, () => all('.suf'), ['MXN', 'MXN']],
		['placeholder of a day', { type: 'date', placeholder: 'Sin día' }, () => all('.t-date'), ['Sin día', 'Sin día']],
		['placeholder of a time', { type: 'time', placeholder: 'Sin hora' }, () => reached().map((one) => one.placeholder), ['Sin hora', 'Sin hora']],
		['clearLabel of a day', { ...day, optional: 'opcional', clearLabel: 'Vaciar' }, labels, [null, 'Vaciar', null, 'Vaciar']],
		['clearLabel of a time', { ...time, optional: 'opcional', clearLabel: 'Vaciar' }, labels, ['Vaciar', 'Vaciar']],
		['locale', { ...day, locale: 'en-US' }, () => all('.t-date'), ['Dec 14, 2026', 'Dec 18, 2026']],
		['refusedText', { ...day, max: '2026-12-16', refusedText: 'Ese día no.' }, () => [...document.querySelectorAll<HTMLInputElement>('input[type="date"]')].map((one) => one.validationMessage), ['', 'Ese día no.']]
	])('hands its %s to both boxes', (_, props, read, expected) => {
		draw(props);
		expect(read()).toEqual(expected);
	});

	it('hands the names of the calendar', () => {
		draw({ ...day, yearsLabel: 'Otro año', prevLabel: (step: string) => `Antes: ${step}`, nextLabel: (step: string) => `Después: ${step}` });
		open();
		const said = document.querySelector('.t-cal')!.outerHTML;
		for (const one of ['Otro año', 'Antes: month', 'Después: month']) expect(said).toContain(one);
	});

	it('hands the names of the columns of a time', () => {
		draw({ ...time, hourLabel: 'Hr', minuteLabel: 'Min' });
		open();
		const said = document.querySelector('.t-times')!.outerHTML;
		for (const one of ['Hr', 'Min']) expect(said).toContain(one);
	});
});

describe('the days out of the limits of a range', () => {
	it('are off in the calendar of both boxes', () => {
		mounted = mount(RangeTypesFixture as never, { target: document.body, props: { type: 'date', start: '2026-12-14', end: '2026-12-18', min: '2026-12-10', max: '2026-12-20' } as never });
		flushSync();
		const press = (one: Element) => {
			(one as HTMLElement).click();
			flushSync();
		};
		for (const [at, box] of boxes().entries()) {
			press(reached()[at]);
			const days = [...box.querySelectorAll('.t-cal-body button')];
			expect(days.filter((one) => one.getAttribute('aria-disabled') !== 'true').map((one) => one.textContent!.trim())).toEqual(['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20']);
			press(days.find((one) => one.textContent!.trim() === '22')!);
			expect(document.querySelector('#value')!.textContent).toBe('2026-12-14 2026-12-18');
			document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
			flushSync();
		}
	});
});

describe('a quantity without what it asks for', () => {
	it('starts at 1 without a number nor a limit, and asks for them and for the names of its buttons in development', () => {
		draw({ type: 'quantity' });
		expect(reached().map((one) => one.value)).toEqual(['1', '1']);
		expect(warnings()).toEqual([
			'RangeField: a `quantity` needs a number in `start` and in `end`: without it, its box shows `min`.',
			'RangeField: a `quantity` needs `decreaseLabel` and `increaseLabel`, the names of its buttons.'
		]);
	});

	it('asks for nothing with them', () => {
		draw({ type: 'quantity', start: 1, end: 2, ...buttons });
		expect(warnings()).toEqual([]);
	});
});

describe('a wrong use of RangeField', () => {
	it('says nothing in production', () => {
		mode.development = false;
		try {
			draw({ type: 'date', label: undefined });
			unmount(mounted!);
			draw({ type: 'quantity' });
			unmount(mounted!);
			draw({ type: 'time', min: '18:00', max: '02:00' });
			expect(warnings()).toEqual([]);
		} finally {
			mode.development = true;
		}
	});
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations } from '../../shared/deprecated';
import RangeField from '../RangeField.svelte';
import Loose from './Loose.test.svelte';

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
function draw(props: Record<string, unknown>) {
	const state = $state<Record<string, unknown>>({ start: undefined, end: undefined, ...props });
	mounted = mount(RangeField as never, { target: document.body, props: { ...texts, ...props, get start() { return state.start; }, set start(next) { state.start = next; }, get end() { return state.end; }, set end(next) { state.end = next; } } as never });
	flushSync();
	return state;
}

describe('RangeField as a product of v0.14.0 writes it', () => {
	const sent = () => Object.fromEntries(new FormData(document.querySelector('form')!));

	it('works with texts and with the name that the product draws, and only asks for its name', () => {
		mounted = mount(Loose, { target: document.body });
		flushSync();
		expect(sent()).toEqual({ starts_on: '2026-12-14', ends_on: '2026-12-18', opens_at: '09:00', closes_at: '13:00' });
		// The name of the product is the only one that is seen, and nothing is wrong
		expect([...document.querySelectorAll('.t-label:not(.t-vh)')].map((one) => one.textContent)).toEqual(['Vigencia', 'Turno 1']);
		expect(document.querySelectorAll('.t-help, .is-error')).toHaveLength(0);
		expect(warnings()).toEqual(['RangeField: it has no name for a screen reader: give it `label`, or `labelledby` with the id of the name you draw.']);
	});

	it('gives its texts back as texts, empty when a box is emptied', () => {
		mounted = mount(Loose, { target: document.body });
		flushSync();
		const time = [...document.querySelectorAll<HTMLInputElement>('input[role="combobox"]')][1];
		time.value = '';
		time.dispatchEvent(new InputEvent('input', { bubbles: true }));
		time.dispatchEvent(new FocusEvent('blur'));
		flushSync();
		expect(JSON.parse(document.querySelector('output')!.textContent!)).toEqual({ startsOn: '2026-12-14', endsOn: '2026-12-18', opens: '09:00', closes: '' });
	});

	it('starts with empty texts, and says at once what the product found', () => {
		mounted = mount(Loose, { target: document.body, props: { startsOn: '', endsOn: '', wrong: 'Falta la vigencia.' } });
		flushSync();
		expect(document.querySelector('.t-help--error')!.textContent).toBe('Falta la vigencia.');
		expect(document.querySelectorAll('.t-date.is-error')).toHaveLength(2);
		expect(sent()).toMatchObject({ starts_on: '', ends_on: '' });
	});
});

describe('what RangeField stops taking in v0.16.0', () => {
	const icon = (() => {}) as never;

	it('is any type but its six, which are drawn as before', () => {
		draw({ start: 'a', end: 'b' });
		expect([...document.querySelectorAll('input')].map((one) => [one.type, one.value])).toEqual([['text', 'a'], ['text', 'b']]);
		expect(warnings()).toEqual(['RangeField: `type.text` is deprecated, use `type.quantity`, `type.number`, `type.money`, `type.percent`, `type.date` and `type.time`; it is removed in v0.16.0.']);
		unmount(mounted!);
		draw({ type: 'month', start: '2026-01', end: '2026-02' });
		expect(document.querySelectorAll('input[type="month"]')).toHaveLength(2);
		expect(warnings()[1]).toBe('RangeField: the type «month» is deprecated; it is removed in v0.16.0. Use one of `quantity`, `number`, `money`, `percent`, `date` or `time`.');
	});

	it('is the icon, which each type brings', () => {
		draw({ type: 'date', start: '2026-12-14', end: '2026-12-18', icon });
		expect(document.querySelectorAll('.t-range .t-ico')).toHaveLength(2);
		expect(warnings()).toEqual(['RangeField: `icon` is deprecated; it is removed in v0.16.0.']);
	});

	it('is a number given as a text, which goes back as one', () => {
		const state = draw({ type: 'number', start: '9', end: '10' });
		const field = document.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])')[1];
		expect(field.value).toBe('10');
		field.value = '12';
		field.dispatchEvent(new InputEvent('input', { bubbles: true }));
		flushSync();
		expect(state.end).toBe('12');
		field.value = '';
		field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
		flushSync();
		expect(state.end).toBe('');
		expect(warnings()).toEqual(['RangeField: a text in `start` or `end` of a `number` is deprecated: give it a number, or `null`. It is removed in v0.16.0.']);
	});

	it('is nothing else: a period with its name and its type does not warn', () => {
		draw({ type: 'money', start: 1, end: 2 });
		expect(warnings()).toEqual([]);
	});
});

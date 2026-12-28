// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations } from '../../shared/deprecated';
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

describe('RangeField with the name that the product draws', () => {
	const sent = () => Object.fromEntries(new FormData(document.querySelector('form')!));

	it('works with texts, and only asks for its name', () => {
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

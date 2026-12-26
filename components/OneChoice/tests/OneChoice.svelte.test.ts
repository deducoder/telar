// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import OneChoice from '../OneChoice.svelte';

let mounted: Record<string, unknown> | undefined;

const names = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];
const make = (n: number) => names.slice(0, n).map((label, i) => ({ value: `v${i + 1}`, label }));

function setup(count: number, value: string | undefined = undefined, props: Record<string, unknown> = {}) {
	const state = $state({ value, changes: [] as string[] });
	mounted = mount(OneChoice, {
		target: document.body,
		props: {
			options: make(count),
			label: 'Category',
			placeholder: 'Choose one',
			doneLabel: 'Done',
			closeLabel: 'Close',
			onchange: (next: string) => state.changes.push(next),
			...props,
			get value() {
				return state.value;
			},
			set value(next: string | undefined) {
				state.value = next;
			}
		}
	});
	flushSync();
	return state;
}

beforeEach(() => {
	window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

const radios = (root: ParentNode = document) => [...root.querySelectorAll<HTMLInputElement>('.t-group > label.t-line > input.t-radio')];

describe('OneChoice with six options or fewer', () => {
	it('shows its options as rows of one radio group, each with its circle last, the chosen one checked', () => {
		setup(6, 'v2');
		const group = document.querySelector('.t-group[role="radiogroup"]')!;
		expect(group.getAttribute('aria-label')).toBe('Category');
		expect(radios().map((radio) => radio.checked)).toEqual([false, true, false, false, false, false]);
		expect(radios().every((radio) => radio === radio.parentElement!.lastElementChild)).toBe(true);
		expect(new Set(radios().map((radio) => radio.name)).size).toBe(1);
		expect(document.querySelector('.t-dl-row')).toBeNull();
	});

	it('chooses the option of the row and gives its value, and the one that was chosen is not any more', () => {
		const state = setup(4, 'v2');
		radios()[3].click();
		flushSync();
		expect(state.value).toBe('v4');
		expect(state.changes).toEqual(['v4']);
		expect(radios().map((radio) => radio.checked)).toEqual([false, false, false, true]);
	});
});

describe('OneChoice with more than six options', () => {
	it('shows one row with the chosen option, or the placeholder while there is none, that opens a sheet', () => {
		setup(9);
		const row = document.querySelector<HTMLButtonElement>('button.t-dl-row')!;
		expect(row.textContent!.trim()).toBe('Choose one');
		expect(row.getAttribute('aria-haspopup')).toBe('dialog');
		expect(radios()).toHaveLength(0);
	});

	it('shows the name of the chosen option on its row', () => {
		setup(9, 'v7');
		expect(document.querySelector('button.t-dl-row')!.textContent!.trim()).toBe('Siete');
	});
});

describe('OneChoice, deprecated', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	beforeEach(() => {
		forgetDeprecations();
		warn.mockClear();
	});
	afterEach(() => {
		mode.development = true;
	});

	it('warns once in development that Choice replaces it and when it is removed', () => {
		setup(4, 'v2');
		unmount(mounted!);
		setup(4, 'v2');
		expect(warn.mock.calls).toEqual([['OneChoice: `OneChoice` is deprecated, use `Choice`; it is removed in v0.16.0.']]);
	});

	it('does not warn in production', () => {
		mode.development = false;
		setup(4, 'v2');
		flushSync();
		expect(warn).not.toHaveBeenCalled();
	});
});

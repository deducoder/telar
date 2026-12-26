// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import MultiChoice from '../MultiChoice.svelte';

let mounted: Record<string, unknown> | undefined;

const names = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];
const make = (n: number) => names.slice(0, n).map((label, i) => ({ value: `v${i + 1}`, label }));

function setup(count: number, value: string[] = [], props: Record<string, unknown> = {}) {
	const state = $state({ value });
	mounted = mount(MultiChoice, {
		target: document.body,
		props: {
			options: make(count),
			label: 'Categories',
			doneLabel: 'Done',
			closeLabel: 'Close',
			summary: (chosen: { label: string }[]) => (chosen.length ? chosen.map((option) => option.label).join(', ') : 'None'),
			count: (chosen: number, total: number) => `${chosen} of ${total}`,
			...props,
			get value() {
				return state.value;
			},
			set value(next: string[]) {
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

const row = () => document.querySelector<HTMLElement>('.t-dl-row')!;
const checks = (root: ParentNode = document) => [...root.querySelectorAll<HTMLInputElement>('.t-group > label.t-line > input.t-check')];
const sheet = () => document.querySelector<HTMLElement>('.t-sheet');

describe('MultiChoice with six options or fewer', () => {
	it('shows its options as rows of one group, each with its check last, the chosen ones checked', () => {
		setup(6, ['v2']);
		const group = document.querySelector('.t-group[role="group"]')!;
		expect(group.getAttribute('aria-label')).toBe('Categories');
		expect(checks().map((check) => check.checked)).toEqual([false, true, false, false, false, false]);
		expect(group.querySelectorAll(':scope > label.t-line')).toHaveLength(6);
		expect(checks().every((check) => check === check.parentElement!.lastElementChild)).toBe(true);
		expect(document.querySelector('.t-dl-row')).toBeNull();
	});

	it('adds and removes a value when a row is toggled, in the order of the options', () => {
		const state = setup(4, ['v3']);
		checks()[0].click();
		flushSync();
		expect(state.value).toEqual(['v1', 'v3']);
		checks()[2].click();
		flushSync();
		expect(state.value).toEqual(['v1']);
	});

	it('keeps an option that cannot be chosen visible and off, with its detail as a second line under its name', () => {
		setup(3, [], { options: [{ value: 'a', label: 'A', disabled: true, detail: 'No stock' }, { value: 'b', label: 'B' }] });
		expect(checks()[0].disabled).toBe(true);
		expect(document.querySelector('label.t-line.is-off > span:first-child > small')!.textContent).toBe('No stock');
		// The text of the row keeps the name and its second line apart, for whatever reads it in one run
		expect(document.querySelector('label.t-line.is-off')!.textContent!.trim()).toBe('A No stock');
	});
});

describe('MultiChoice with more than six options', () => {
	it('shows one two-line link row with the chosen names and the count, from the texts of the product', () => {
		setup(9, ['v2', 'v5']);
		expect(document.querySelectorAll('label.t-line')).toHaveLength(0);
		expect(row().classList.contains('t-dl-row--2')).toBe(true);
		expect(row().querySelector('b')!.textContent).toBe('Dos, Cinco');
		expect(row().querySelector('small')!.textContent).toBe('2 of 9');
		expect(row().tagName).toBe('BUTTON');
		expect(row().getAttribute('type')).toBe('button');
		expect(sheet()).toBeNull();
	});

	it('hands the summary an empty list when nothing is chosen', () => {
		setup(9);
		expect(row().querySelector('b')!.textContent).toBe('None');
		expect(row().querySelector('small')!.textContent).toBe('0 of 9');
	});

	it('opens a sheet section with the same rows of a group, one for each option, when the row is tapped', async () => {
		setup(9, ['v2', 'v5']);
		row().click();
		flushSync();
		await tick();
		expect(sheet()).toBeTruthy();
		expect(sheet()!.textContent).toContain('Categories');
		const inside = checks(sheet()!);
		expect(inside).toHaveLength(9);
		expect(inside.filter((check) => check.checked).length).toBe(2);
		expect(sheet()!.querySelector('.t-sheet-head .t-iconbtn--primary')?.getAttribute('aria-label')).toBe('Done');
	});

	it('comes back with Done and shows the new selection in the row', async () => {
		const state = setup(9, ['v2']);
		row().click();
		flushSync();
		await tick();
		checks(sheet()!)[6].click();
		flushSync();
		const done = sheet()!.querySelector<HTMLButtonElement>('button[aria-label="Done"]')!;
		done.click();
		flushSync();
		await new Promise((resolve) => setTimeout(resolve, 600));
		expect(state.value).toEqual(['v2', 'v7']);
		expect(document.querySelector('.t-sheet')).toBeNull();
		expect(row().querySelector('b')!.textContent).toBe('Dos, Siete');
		expect(row().querySelector('small')!.textContent).toBe('2 of 9');
	});
});

describe('MultiChoice, deprecated', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	beforeEach(() => {
		forgetDeprecations();
		warn.mockClear();
	});
	afterEach(() => {
		mode.development = true;
	});

	it('warns once in development that Choice replaces it and when it is removed', () => {
		setup(4, ['v2']);
		unmount(mounted!);
		setup(4, ['v2']);
		expect(warn.mock.calls).toEqual([['MultiChoice: `MultiChoice` is deprecated, use `Choice`; it is removed in v0.16.0.']]);
	});

	it('does not warn in production', () => {
		mode.development = false;
		setup(4, ['v2']);
		flushSync();
		expect(warn).not.toHaveBeenCalled();
	});
});

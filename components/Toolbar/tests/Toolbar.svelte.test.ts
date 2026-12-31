// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Toolbar from '../Toolbar.svelte';

let mounted: Record<string, unknown> | undefined;

const pills = createRawSnippet(() => ({ render: () => '<span><button class="t-pill" aria-pressed="true">All</button><button class="t-pill" aria-pressed="false">One</button></span>' }));
const views = [
	{ value: 'list', label: 'List', icon: 'M0 0Z' },
	{ value: 'grid', label: 'Grid', icon: 'M1 1Z' }
];
const filters = [
	{ key: 'section', label: 'Section', all: 'All the sections', options: [{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }] },
	{ key: 'state', label: 'State', all: 'All the states', options: [{ value: 'on', label: 'Available' }, { value: 'off', label: 'Paused' }] }
];
const selects = () => Array.from(document.querySelectorAll<HTMLSelectElement>('.t-toolbar-filters select'));
const says = () => selects().map((s) => s.selectedOptions[0].textContent);

function pick(at: number, value: string) {
	selects()[at].value = value;
	selects()[at].dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();
}

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(Toolbar, { target: document.body, props: { searchLabel: 'Search', viewsLabel: 'View', views, view: 'list', ...props } });
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Toolbar', () => {
	it('renders t-toolbar with the search and, at the end, the icon segmented control', () => {
		setup();
		const bar = document.querySelector('.t-toolbar')!;
		expect(Array.from(bar.children).map((c) => c.className)).toEqual(['t-affix', 't-toolbar-end', 't-seg t-seg--icons']);
		const input = bar.querySelector('.t-affix input')!;
		expect(input.getAttribute('placeholder')).toBe('Search');
		expect(input.getAttribute('aria-label')).toBe('Search');
		expect(bar.querySelector('.t-seg')!.getAttribute('aria-label')).toBe('View');
	});

	it('offers each view as a button with its icon and name, the current one pressed', () => {
		setup();
		const buttons = Array.from(document.querySelectorAll('.t-seg--icons > button'));
		expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(['List', 'Grid']);
		expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false']);
		expect(buttons.map((b) => b.querySelector('path')?.getAttribute('d'))).toEqual(['M0 0Z', 'M1 1Z']);
	});

	it('changes the view when a button is tapped and tells the product', () => {
		const onview = vi.fn();
		setup({ onview });
		document.querySelectorAll('.t-seg--icons > button')[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		flushSync();
		expect(onview).toHaveBeenCalledWith('grid');
		expect(document.querySelectorAll('.t-seg--icons > button')[1].getAttribute('aria-pressed')).toBe('true');
	});

	it('tells the product what is typed in the search', () => {
		const onsearch = vi.fn();
		setup({ onsearch });
		const input = document.querySelector<HTMLInputElement>('.t-affix input')!;
		input.value = 'ab';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		expect(onsearch).toHaveBeenCalledWith('ab');
	});

	it('puts the pills in their own row, after the first', () => {
		setup({ pills });
		const bars = document.querySelectorAll('.t-toolbar');
		expect(bars.length).toBe(2);
		expect(bars[1].querySelector(':scope > .t-toolbar-pills .t-pill')).not.toBeNull();
		expect(bars[1].querySelector('.t-affix')).toBeNull();
	});

	it('has one row when there are no pills, and no views control when there are no views', () => {
		setup({ views: undefined });
		expect(document.querySelectorAll('.t-toolbar').length).toBe(1);
		expect(document.querySelector('.t-seg')).toBeNull();
	});

	it('puts the filters after the search and before the views, each one a small loose Select with its name', () => {
		setup({ filters });
		const bar = document.querySelector('.t-toolbar')!;
		expect(Array.from(bar.children).map((c) => c.className)).toEqual(['t-affix', 't-toolbar-tools']);
		expect(Array.from(bar.children[1].children).map((c) => c.className)).toEqual(['t-toolbar-filters', 't-toolbar-end', 't-seg t-seg--icons']);
		const group = bar.querySelector('.t-toolbar-filters')!;
		expect([group.getAttribute('role'), group.getAttribute('aria-label')]).toEqual(['group', 'Filtros']);
		for (const one of group.children) expect(one.matches('.t-select--compact.t-field--small')).toBe(true);
		expect(selects().map((s) => s.getAttribute('aria-label') ?? document.querySelector(`label[for="${s.id}"]`)?.textContent)).toEqual(['Section', 'State']);
	});

	it('says that all are seen in a filter with nothing chosen and which one once it is, and tells the product', () => {
		const onfilter = vi.fn();
		setup({ filters, onfilter });
		expect(says()).toEqual(['All the sections', 'All the states']);
		pick(0, 'two');
		expect(says()).toEqual(['Two', 'All the states']);
		expect(onfilter).toHaveBeenLastCalledWith({ section: 'two' });
		pick(1, 'on');
		expect(onfilter).toHaveBeenLastCalledWith({ section: 'two', state: 'on' });
		pick(0, '');
		expect(says()).toEqual(['All the sections', 'Available']);
		expect(onfilter).toHaveBeenLastCalledWith({ section: null, state: 'on' });
	});

	it('starts with what the product chose', () => {
		setup({ filters, chosen: { state: 'off' } });
		expect(says()).toEqual(['All the sections', 'Paused']);
	});

	it('takes every filter off at once, only while one is on, and leaves the search as it is', () => {
		const onfilter = vi.fn(), onsearch = vi.fn();
		setup({ filters, search: 'cup', onfilter, onsearch });
		const clear = () => document.querySelector<HTMLButtonElement>('.t-toolbar-filters > .t-btn--text.t-btn--small');
		expect(clear()).toBeNull();
		pick(0, 'two');
		expect(clear()!.textContent!.trim()).toBe('Quitar filtros');
		pick(1, 'on');
		// The button goes with the focus on it, so the first filter takes it
		clear()!.focus();
		clear()!.click();
		flushSync();
		expect(says()).toEqual(['All the sections', 'All the states']);
		expect(onfilter).toHaveBeenLastCalledWith({ section: null, state: null });
		expect(document.querySelector<HTMLInputElement>('.t-affix input')!.value).toBe('cup');
		expect(onsearch).not.toHaveBeenCalled();
		expect(clear()).toBeNull();
		expect(document.activeElement).toBe(selects()[0]);
	});

	it('goes without the button when the only filter that was on is taken off, and says it in the words of the product', () => {
		setup({ filters, chosen: { state: 'off' }, clearLabel: 'See all' });
		expect(document.querySelector('.t-toolbar-filters > .t-btn')!.textContent!.trim()).toBe('See all');
		pick(1, '');
		expect(document.querySelector('.t-toolbar-filters > .t-btn')).toBeNull();
	});

	it('leaves what the product keeps in `chosen` that is no filter of now when it takes them off', () => {
		const onfilter = vi.fn();
		setup({ filters, chosen: { section: 'one', branch: 'north' }, onfilter });
		document.querySelector<HTMLButtonElement>('.t-toolbar-filters > .t-btn')!.click();
		flushSync();
		expect(onfilter).toHaveBeenLastCalledWith({ section: null, state: null, branch: 'north' });
	});

	it.each([
		['the first filter that can be used', [{ ...filters[0], options: [] }, filters[1]], () => selects()[1]],
		['the search when none can', [{ ...filters[1], options: [] }], () => document.querySelector('.t-affix input')]
	])('gives the focus of the button that goes to %s', (_, some, holder) => {
		setup({ filters: some, chosen: { state: 'on' } });
		const button = document.querySelector<HTMLButtonElement>('.t-toolbar-filters > .t-btn')!;
		button.focus();
		button.click();
		flushSync();
		expect(document.activeElement).toBe(holder());
	});

	it('goes back with its form, in the filters and in what the product receives', async () => {
		const form = document.body.appendChild(document.createElement('form'));
		const onfilter = vi.fn();
		mounted = mount(Toolbar, { target: form, props: { searchLabel: 'Search', filters, onfilter } });
		flushSync();
		pick(0, 'two');
		form.reset();
		await vi.waitFor(() => expect(onfilter).toHaveBeenLastCalledWith({ section: null }));
		flushSync();
		expect(says()).toEqual(['All the sections', 'All the states']);
		expect(document.querySelector('.t-toolbar-filters > .t-btn')).toBeNull();
	});

	it('has no filters without them, also with pills', () => {
		setup({ filters: [], pills });
		expect(document.querySelector('.t-toolbar-filters')).toBeNull();
		expect(document.querySelectorAll('.t-toolbar').length).toBe(2);
	});
});

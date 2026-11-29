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
});

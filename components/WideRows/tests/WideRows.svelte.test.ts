// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import WideRows from '../WideRows.svelte';

let mounted: Record<string, unknown> | undefined;

const columns = [
	{ key: 'name', label: 'Name' },
	{ key: 'section', label: 'Section' },
	{ key: 'price', label: 'Price', numeric: true }
];
const rows = [
	{ id: 'a', href: '#a', cells: { name: 'Element one', section: 'One', price: '$18' }, note: 'E-001' },
	{ id: 'b', href: '#b', cells: { name: 'Element two', section: 'One', price: '$35' }, note: 'E-002' }
];
const end = createRawSnippet(() => ({ render: () => '<svg class="t-ico"></svg>' }));

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(WideRows, { target: document.body, props: { columns, rows, cols: 'minmax(0,2fr) minmax(0,1fr) 96px', label: 'Elements', ...props } });
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('WideRows', () => {
	it('renders t-wrows with its head and one t-wrow per row, columns taken from --t-cols', () => {
		setup();
		const list = document.querySelector('.t-wrows') as HTMLElement;
		expect(list.style.getPropertyValue('--t-cols')).toBe('minmax(0,2fr) minmax(0,1fr) 96px');
		expect(Array.from(list.children).map((c) => c.className)).toEqual(['t-wrows-head', 't-wrow', 't-wrow']);
		expect(list.getAttribute('aria-label')).toBe('Elements');
	});

	it('writes the headers, and aligns the numbers to the right with t-num', () => {
		setup();
		const head = Array.from(document.querySelectorAll('.t-wrows-head > span'));
		// The last track of the head is the end of the row, with no text.
		expect(head.map((h) => h.textContent)).toEqual(['Name', 'Section', 'Price', '']);
		expect(head.map((h) => h.classList.contains('t-num'))).toEqual([false, false, true, false]);
		const row = document.querySelector('.t-wrow')!;
		expect(Array.from(row.children).map((c) => c.classList.contains('t-num'))).toEqual([false, false, true, false]);
	});

	it('writes the main cell with its note under it and the rest of the cells in order', () => {
		setup();
		const row = document.querySelector('.t-wrow')!;
		expect(row.querySelector('.t-wrow-main')?.firstChild?.textContent).toBe('Element one');
		expect(row.querySelector('.t-wrow-main > small')?.textContent).toBe('E-001');
		expect(Array.from(row.children).map((c) => c.textContent?.replace('E-001', ''))).toEqual(['Element one', 'One', '$18', '']);
		expect(row.lastElementChild?.tagName.toLowerCase()).toBe('svg');
	});

	it('makes each row a link, with no table', () => {
		setup();
		expect(Array.from(document.querySelectorAll('a.t-wrow')).map((a) => a.getAttribute('href'))).toEqual(['#a', '#b']);
		expect(document.querySelector('table, tr, td')).toBeNull();
	});

	it('marks the selected row with aria-current', () => {
		setup({ current: 'b' });
		expect(Array.from(document.querySelectorAll('.t-wrow')).map((r) => r.getAttribute('aria-current'))).toEqual([null, 'true']);
	});

	it('tells the product which row was tapped instead of following the link', () => {
		const onopen = vi.fn();
		setup({ onopen });
		const event = new MouseEvent('click', { bubbles: true, cancelable: true });
		document.querySelectorAll('.t-wrow')[1].dispatchEvent(event);
		expect(onopen).toHaveBeenCalledWith('b');
		expect(event.defaultPrevented).toBe(true);
	});

	it('draws what the product puts at the end of each row', () => {
		setup({ end });
		expect(document.querySelectorAll('.t-wrow > svg').length).toBe(2);
	});
});

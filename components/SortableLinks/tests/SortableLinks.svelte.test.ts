// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import SortableLinks from '../SortableLinks.svelte';

let cmp: ReturnType<typeof mount> | undefined;

afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

const make = (n: number) =>
	Array.from({ length: n }, (_, i) => ({ id: `i${i + 1}`, label: `Item ${i + 1}`, detail: i === 0 ? undefined : `Detail ${i + 1}`, href: `#item-${i + 1}` }));

function render(props: Record<string, unknown> = {}) {
	const onreorder = vi.fn();
	cmp = mount(SortableLinks, {
		target: document.body,
		props: {
			items: make(3),
			moveLabel: 'Move',
			help: 'Shown in this order',
			announce: (item: { label: string }, position: number, total: number) => `${item.label}, position ${position} of ${total}`,
			onreorder,
			...props
		} as never
	});
	flushSync();
	return onreorder;
}

const rows = () => [...document.querySelectorAll<HTMLElement>('.t-dl > .t-srow')];
const labels = () => rows().map((row) => row.querySelector('.t-dl-row')!.textContent!.replace(/\s+/g, ' ').trim());
const grips = () => [...document.querySelectorAll<HTMLButtonElement>('.t-srow > .t-grip')];
const live = () => document.querySelector<HTMLElement>('[aria-live="polite"]')!;
const key = (el: Element, name: string) => {
	el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
	flushSync();
};

describe('SortableLinks', () => {
	it('draws a grip at the left of each row and then a t-dl-row link with its chevron', () => {
		render();
		expect(document.querySelector('.t-group > .t-dl')).toBeTruthy();
		expect(rows()).toHaveLength(3);
		const row = rows()[1];
		expect(row.firstElementChild!.classList.contains('t-grip')).toBe(true);
		const link = row.querySelector<HTMLAnchorElement>('a.t-dl-row')!;
		expect(link.getAttribute('href')).toBe('#item-2');
		expect(link.querySelector('svg.t-ico')).toBeTruthy();
		expect(grips()[1].getAttribute('aria-label')).toBe('Move');
	});

	it('shows one line or two: the detail turns the row into t-dl-row--2', () => {
		render();
		const [first, second] = rows().map((row) => row.querySelector('a.t-dl-row')!);
		expect(first.classList.contains('t-dl-row--2')).toBe(false);
		expect(first.textContent).toContain('Item 1');
		expect(second.classList.contains('t-dl-row--2')).toBe(true);
		expect(second.querySelector('b')!.textContent).toBe('Item 2');
		expect(second.querySelector('small')!.textContent).toBe('Detail 2');
	});

	it('says the order under the list with the text of the product', () => {
		render();
		expect(document.querySelector('.t-group + .t-help')!.textContent).toBe('Shown in this order');
	});

	it('has no grip with a single row', () => {
		render({ items: make(1) });
		expect(grips()).toHaveLength(0);
		expect(rows()).toHaveLength(0);
		expect(document.querySelectorAll('.t-dl > a.t-dl-row')).toHaveLength(1);
	});

	it('moves a row with the keyboard grip, announces it and emits the new order when it is dropped', async () => {
		const onreorder = render();
		grips()[0].focus();
		key(grips()[0], ' ');
		key(grips()[0], 'ArrowDown');
		await Promise.resolve();
		expect(labels()[1]).toContain('Item 1');
		expect(live().textContent).toBe('Item 1, position 2 of 3');
		expect(onreorder).not.toHaveBeenCalled();
		key(grips()[1], 'Enter');
		expect(onreorder.mock.calls[0][0].map((item: { id: string }) => item.id)).toEqual(['i2', 'i1', 'i3']);
	});

	it('puts the row back with Escape', async () => {
		render();
		grips()[1].focus();
		key(grips()[1], ' ');
		key(grips()[1], 'ArrowDown');
		await Promise.resolve();
		key(grips()[2], 'Escape');
		await Promise.resolve();
		expect(labels().map((text) => text.slice(0, 6))).toEqual(['Item 1', 'Item 2', 'Item 3']);
	});
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Card from '../Card.svelte';

let mounted: Record<string, unknown> | undefined;

const actions = createRawSnippet(() => ({ render: () => '<span><button class="t-btn t-btn--secondary">Reject</button><button class="t-btn t-btn--primary">Accept</button></span>' }));
const badge = createRawSnippet(() => ({ render: () => '<span class="t-badge t-badge--warning">12 min</span>' }));

function setup(props: Record<string, unknown> = {}) {
	const onopen = vi.fn();
	mounted = mount(Card, {
		target: document.body,
		props: { title: 'Request 7F3K', time: '10:41 · 2 min ago', summary: '2 × One, 1 × Two', totalLabel: 'Total', totalHelp: 'Waits for you', total: '$145.00', actions, onopen, ...props }
	});
	flushSync();
	return { onopen };
}

const card = () => document.querySelector('article')!;
const click = (el: Element) => {
	el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
	flushSync();
};

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Card fixed', () => {
	it('is an article t-card--fixed with the head, the summary line, the total and the foot in that order', () => {
		setup();
		expect(card().className).toBe('t-card t-card--act t-card--fixed');
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-head', 't-card-sum', 't-total', 't-card-foot']);
	});

	it('writes the title, the time, the summary and the total', () => {
		setup();
		expect(card().querySelector('.t-card-head h4')?.textContent).toBe('Request 7F3K');
		expect(card().querySelector('.t-card-head > div > span')?.textContent).toBe('10:41 · 2 min ago');
		expect(card().querySelector('.t-card-sum')?.textContent).toBe('2 × One, 1 × Two');
		expect(card().querySelector('.t-total > div > span')?.textContent).toBe('Total');
		expect(card().querySelector('.t-total small')?.textContent).toBe('Waits for you');
		expect(card().querySelector('.t-total > span')?.textContent).toBe('$145.00');
	});

	it('puts a badge or an options button at the end of the head', () => {
		setup({ end: badge });
		expect(card().querySelector('.t-card-head > .t-badge')?.textContent).toBe('12 min');
	});

	it('shows one help line in the foot when the card has no actions', () => {
		setup({ actions: undefined, help: 'Delivered with its code' });
		const foot = card().querySelector('.t-card-foot')!;
		expect(foot.querySelector('.t-help')?.textContent).toBe('Delivered with its code');
		expect(foot.querySelector('button')).toBeNull();
	});

	it('has no control to expand', () => {
		setup();
		expect(card().querySelector('[aria-expanded]')).toBeNull();
	});

	it('opens the detail when it is tapped outside its buttons', () => {
		const { onopen } = setup();
		click(card());
		click(card().querySelector('.t-card-sum')!);
		expect(onopen).toHaveBeenCalledTimes(2);
	});

	it('lets its buttons act without opening the detail', () => {
		const { onopen } = setup();
		click(card().querySelector('.t-btn--primary')!);
		expect(onopen).not.toHaveBeenCalled();
	});

	it('opens the detail with Enter or Space on the card, not on a button of it', () => {
		const { onopen } = setup();
		const key = (el: Element, k: string) => {
			el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
			flushSync();
		};
		key(card(), 'Enter');
		key(card(), ' ');
		expect(onopen).toHaveBeenCalledTimes(2);
		key(card().querySelector('.t-btn--primary')!, 'Enter');
		expect(onopen).toHaveBeenCalledTimes(2);
		expect(card().getAttribute('tabindex')).toBe('0');
	});

	it('marks the card whose detail is open with aria-current', () => {
		setup({ current: true });
		expect(card().getAttribute('aria-current')).toBe('true');
		unmount(mounted!);
		document.body.innerHTML = '';
		setup();
		expect(card().hasAttribute('aria-current')).toBe(false);
	});
});

describe('Card with a status', () => {
	const status = createRawSnippet(() => ({ render: () => '<span class="t-badge t-badge--plain t-badge--warning">En curso</span>' }));

	it('puts the status in the detail line of its head, before the time, and leaves the end of the head free', () => {
		setup({ status });
		const line = document.querySelector('.t-card-head h4')!.nextElementSibling!;
		expect(line.firstElementChild?.className).toBe('t-badge t-badge--plain t-badge--warning');
		expect(line.textContent).toBe('En curso· 10:41 · 2 min ago');
		expect(document.querySelector('.t-card-head')!.children.length).toBe(1);
	});

	it('shows the status without a time', () => {
		setup({ status, time: undefined });
		expect(document.querySelector('.t-card-head h4')!.nextElementSibling!.textContent).toBe('En curso');
	});

	it('keeps the ordinary line of a plain time when it has no status', () => {
		setup();
		expect(document.querySelector('.t-card-head h4')!.nextElementSibling!.outerHTML).toBe('<span>10:41 · 2 min ago</span>');
	});
});

// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mount, unmount, flushSync, createRawSnippet } from 'svelte';
import SummaryBar from '../SummaryBar.svelte';

let cmp: ReturnType<typeof mount> | undefined;
let wide = false;
let reduced = false;

beforeEach(() => {
	vi.useFakeTimers();
	wide = false;
	reduced = false;
	HTMLElement.prototype.animate = vi.fn(() => ({ cancel() {}, finished: Promise.resolve(), onfinish: null })) as never;
	window.matchMedia = ((q: string) => ({
		matches: (wide && q.includes('600')) || (reduced && q.includes('reduce')),
		media: q,
		addEventListener() {},
		removeEventListener() {}
	})) as never;
});
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
});

function render(props: Record<string, unknown> = {}) {
	const state = $state({ visible: true, title: '2 items', detail: '$145.00', ...props });
	cmp = mount(SummaryBar, {
		target: document.body,
		props: {
			actionLabel: 'Continue',
			...props,
			get visible() {
				return state.visible as boolean;
			},
			get title() {
				return state.title as string;
			},
			get detail() {
				return state.detail as string;
			}
		} as never
	});
	flushSync();
	return state;
}

const bar = () => document.querySelector<HTMLElement>('.t-sumbar');
const live = () => document.querySelector<HTMLElement>('[aria-live="polite"]')!;

describe('SummaryBar', () => {
	it('shows the count and the total on the left and one primary button on the right', () => {
		render();
		expect(bar()!.querySelector('.t-sumbar-t b')!.textContent).toBe('2 items');
		expect(bar()!.querySelector('.t-sumbar-t small')!.textContent).toBe('$145.00');
		const b = bar()!.querySelector('button')!;
		expect(b.className).toContain('t-btn t-btn--primary');
		expect(b.textContent).toBe('Continue');
	});

	it('tells the product when the button is pressed', () => {
		const onaction = vi.fn();
		render({ onaction });
		bar()!.querySelector('button')!.click();
		expect(onaction).toHaveBeenCalled();
	});

	it('is not there when nothing is selected, and floats in when there is a selection', async () => {
		const s = render({ visible: false });
		expect(bar()).toBeNull();
		s.visible = true;
		flushSync();
		expect(bar()).toBeTruthy();
		expect(HTMLElement.prototype.animate).toHaveBeenCalled();
	});

	it('goes out when the selection empties', async () => {
		reduced = true; // jsdom cannot finish a web animation; without motion the bar leaves at once
		const s = render();
		s.visible = false;
		flushSync();
		await vi.advanceTimersByTimeAsync(300);
		expect(bar()).toBeNull();
	});

	it('announces politely half a second after the last change, not before', async () => {
		const s = render();
		expect(live().textContent).toBe('');
		await vi.advanceTimersByTimeAsync(500);
		expect(live().textContent).toBe('2 items, $145.00');
		s.title = '3 items';
		flushSync();
		await vi.advanceTimersByTimeAsync(300);
		s.detail = '$200.00';
		flushSync();
		await vi.advanceTimersByTimeAsync(300);
		expect(live().textContent).toBe('2 items, $145.00');
		await vi.advanceTimersByTimeAsync(200);
		expect(live().textContent).toBe('3 items, $200.00');
	});

	it('keeps its live region out of the visible bar', () => {
		render();
		expect(live().classList.contains('t-vh')).toBe(true);
		expect(bar()!.contains(live())).toBe(false);
	});

	it('when disabled keeps the summary and says why', () => {
		render({ disabled: true, disabledReason: 'Minimum 2 items' });
		const b = bar()!.querySelector('button')!;
		expect(b.disabled).toBe(true);
		expect(bar()!.querySelector('.t-sumbar-t b')!.textContent).toBe('2 items');
		const small = bar()!.querySelector('small')!;
		expect(small.textContent).toBe('$145.00 · Minimum 2 items');
		expect(b.getAttribute('aria-describedby')).toBe(small.id);
	});

	it('sits 16 above the tab bar when there is one', () => {
		render({ withTabBar: true });
		expect(document.querySelector('.t-sumbar-wrap')!.classList.contains('t-sumbar-wrap--tabs')).toBe(true);
		unmount(cmp!);
		document.body.innerHTML = '';
		render();
		expect(document.querySelector('.t-sumbar-wrap')!.classList.contains('t-sumbar-wrap--tabs')).toBe(false);
	});

	it('is centered with a maximum width on a tablet', () => {
		wide = true;
		render();
		expect(bar()!.classList.contains('t-sumbar--wide')).toBe(true);
	});

	it('holds in its own zone what goes above the bar, like the tracker', () => {
		render({ above: createRawSnippet(() => ({ render: () => '<a class="t-tracker" href="#">estado</a>' })) });
		const wrap = document.querySelector('.t-sumbar-wrap')!;
		expect([...wrap.children].map((el) => el.className.split(' ')[0])).toEqual(['t-tracker', 't-sumbar']);
	});
});

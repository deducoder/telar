// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { tick } from 'svelte';
import { mount, unmount, flushSync } from 'svelte';
import Sortable from '../Sortable.svelte';

let cmp: ReturnType<typeof mount> | undefined;

const make = (n: number) =>
	Array.from({ length: n }, (_, i) => ({ id: `i${i + 1}`, label: `Item ${i + 1}`, detail: `Detail ${i + 1}` }));

beforeEach(() => {
	vi.useFakeTimers();
	// rows 56 tall with 8 between, starting at y=0
	Element.prototype.getBoundingClientRect = function () {
		const row = (this as HTMLElement).closest?.('.it') as HTMLElement | null;
		if (this.classList?.contains('it') || row === this) {
			const all = [...document.querySelectorAll('.t-sort .it')];
			const i = all.indexOf(this as HTMLElement);
			return { top: i * 64, bottom: i * 64 + 56, height: 56, left: 0, right: 300, width: 300, x: 0, y: i * 64 } as DOMRect;
		}
		if (this.classList?.contains('t-sort')) {
			return { top: 0, bottom: 400, height: 400, left: 0, right: 300, width: 300, x: 0, y: 0 } as DOMRect;
		}
		return { top: 0, bottom: 0, height: 0, left: 0, right: 0, width: 0, x: 0, y: 0 } as DOMRect;
	};
});
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
});

function render(props: Record<string, unknown> = {}) {
	const onreorder = vi.fn();
	cmp = mount(Sortable, {
		target: document.body,
		props: {
			items: make(4),
			moveLabel: 'Move',
			help: 'Drag the handle to reorder',
			announce: (item: { label: string }, position: number, total: number) =>
				`${item.label}, position ${position} of ${total}`,
			onreorder,
			...props
		} as never
	});
	flushSync();
	return onreorder;
}

const rows = () => [...document.querySelectorAll<HTMLElement>('.t-sort .it')];
const grips = () => [...document.querySelectorAll<HTMLButtonElement>('.t-sort .t-grip')];
const labels = () => rows().map((r) => r.querySelector('span')!.firstChild!.textContent);
const live = () => document.querySelector<HTMLElement>('[aria-live="polite"]')!;

function pointer(type: string, target: EventTarget, y: number) {
	const e = new MouseEvent(type, { bubbles: true, clientY: y, clientX: 10 });
	Object.defineProperty(e, 'pointerId', { value: 1 });
	Object.defineProperty(e, 'pointerType', { value: 'touch' });
	target.dispatchEvent(e);
	flushSync();
}

describe('Sortable', () => {
	it('shows a handle on every row of a list of two or more, with the help', () => {
		render();
		expect(grips()).toHaveLength(4);
		expect(grips()[0].getAttribute('aria-label')).toBe('Move');
		expect(document.querySelector('.t-help')!.textContent).toContain('Drag the handle to reorder');
		expect(labels()).toEqual(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
	});

	it('a list of one has no handle, no help, and the row aligns its text to 16', () => {
		render({ items: make(1) });
		expect(grips()).toHaveLength(0);
		expect(document.querySelector('.t-help')).toBeNull();
		expect(rows()[0].classList.contains('no-grip')).toBe(true);
	});

	it('lifts the row at once when the handle is pressed, with no long press', () => {
		render();
		pointer('pointerdown', grips()[1], 70);
		expect(rows()[1].classList.contains('is-lifted')).toBe(true);
	});

	it('moves the rows it passes to make room where it will drop, with no line, and reorders on release', async () => {
		const onreorder = render();
		pointer('pointerdown', grips()[0], 28);
		pointer('pointermove', window, 170);
		await tick();
		expect(document.querySelector('.t-sort .drop')).toBeNull();
		expect(document.querySelector('.t-sort')!.classList.contains('is-sorting')).toBe(true);
		// The two rows it passed go up a row; the last stays.
		expect(rows().slice(1).map((row) => row.style.transform)).toEqual(['translateY(-64px)', 'translateY(-64px)', '']);
		pointer('pointerup', window, 170);
		expect(document.querySelector('.drop')).toBeNull();
		expect(rows().some((r) => r.classList.contains('is-lifted'))).toBe(false);
		expect(labels()).toEqual(['Item 2', 'Item 3', 'Item 1', 'Item 4']);
		expect(onreorder).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ id: 'i1' })]));
		expect(onreorder.mock.calls[0][0].map((i: { id: string }) => i.id)).toEqual(['i2', 'i3', 'i1', 'i4']);
	});

	it('announces the new position after a drop', () => {
		render();
		pointer('pointerdown', grips()[0], 28);
		pointer('pointermove', window, 170);
		pointer('pointerup', window, 170);
		expect(live().textContent).toBe('Item 1, position 3 of 4');
	});

	it('keeps the order when it is dropped where it was', () => {
		const onreorder = render();
		pointer('pointerdown', grips()[1], 92);
		pointer('pointerup', window, 92);
		expect(onreorder).not.toHaveBeenCalled();
		expect(labels()).toEqual(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
	});

	it('moves with the arrows from the handle and keeps the focus on it', async () => {
		const onreorder = render();
		grips()[1].focus();
		grips()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
		flushSync();
		await Promise.resolve();
		expect(labels()).toEqual(['Item 1', 'Item 3', 'Item 2', 'Item 4']);
		expect(document.activeElement).toBe(grips()[2]);
		expect(live().textContent).toBe('Item 2, position 3 of 4');
		grips()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
		flushSync();
		expect(labels()).toEqual(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
		expect(onreorder).toHaveBeenCalledTimes(2);
	});

	const key = (el: Element, name: string) => {
		el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
		flushSync();
	};

	it('lifts the row with Space, moves it with the arrows and drops it with Space or Enter', async () => {
		const onreorder = render();
		grips()[0].focus();
		key(grips()[0], ' ');
		expect(rows()[0].classList.contains('is-lifted')).toBe(true);
		key(grips()[0], 'ArrowDown');
		await Promise.resolve();
		expect(labels()).toEqual(['Item 2', 'Item 1', 'Item 3', 'Item 4']);
		expect(rows()[1].classList.contains('is-lifted')).toBe(true);
		expect(live().textContent).toBe('Item 1, position 2 of 4');
		key(grips()[1], 'Enter');
		expect(rows().some((r) => r.classList.contains('is-lifted'))).toBe(false);
		expect(labels()).toEqual(['Item 2', 'Item 1', 'Item 3', 'Item 4']);
		expect(onreorder.mock.calls.at(-1)![0].map((i: { id: string }) => i.id)).toEqual(['i2', 'i1', 'i3', 'i4']);
	});

	it('puts the row back where it was with Escape and says so', async () => {
		const onreorder = render();
		grips()[1].focus();
		key(grips()[1], ' ');
		key(grips()[1], 'ArrowDown');
		await Promise.resolve();
		key(grips()[2], 'ArrowDown');
		await Promise.resolve();
		expect(labels()).toEqual(['Item 1', 'Item 3', 'Item 4', 'Item 2']);
		key(grips()[3], 'Escape');
		await Promise.resolve();
		expect(labels()).toEqual(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
		expect(rows().some((r) => r.classList.contains('is-lifted'))).toBe(false);
		expect(live().textContent).toBe('Item 2, position 2 of 4');
		expect(onreorder.mock.calls.at(-1)![0].map((i: { id: string }) => i.id)).toEqual(['i1', 'i2', 'i3', 'i4']);
		expect(document.activeElement).toBe(grips()[1]);
	});

	it('does not move past the ends', () => {
		const onreorder = render();
		grips()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
		grips()[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
		flushSync();
		expect(onreorder).not.toHaveBeenCalled();
	});

	it('scrolls the list by itself when the drag gets within 48 of its edge', async () => {
		const scroller = document.createElement('div');
		scroller.scrollBy = vi.fn() as never;
		scroller.getBoundingClientRect = () => ({ top: 0, bottom: 400, height: 400, left: 0, right: 300, width: 300 }) as DOMRect;
		render({ scroller });
		pointer('pointerdown', grips()[0], 28);
		pointer('pointermove', window, 380);
		await vi.advanceTimersByTimeAsync(50);
		expect(scroller.scrollBy).toHaveBeenCalled();
		expect((scroller.scrollBy as ReturnType<typeof vi.fn>).mock.calls[0][0].top).toBeGreaterThan(0);
		(scroller.scrollBy as ReturnType<typeof vi.fn>).mockClear();
		pointer('pointermove', window, 200);
		await vi.advanceTimersByTimeAsync(50);
		expect(scroller.scrollBy).not.toHaveBeenCalled();
		pointer('pointerup', window, 200);
	});
});

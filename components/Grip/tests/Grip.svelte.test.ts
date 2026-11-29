// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import Grip from '../Grip.svelte';

let cmp: ReturnType<typeof mount> | undefined;

afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	const handlers = { onlift: vi.fn(), onmove: vi.fn(), ondrop: vi.fn(), oncancel: vi.fn() };
	cmp = mount(Grip, { target: document.body, props: { label: 'Move', ...handlers, ...props } as never });
	flushSync();
	return handlers;
}

const grip = () => document.querySelector<HTMLButtonElement>('button')!;

function press(key: string) {
	const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
	grip().dispatchEvent(event);
	flushSync();
	return event;
}

describe('Grip', () => {
	it('is a .t-grip button with the label of the product and the drag_indicator icon', () => {
		render();
		expect(grip().type).toBe('button');
		expect(grip().classList.contains('t-grip')).toBe(true);
		expect(grip().getAttribute('aria-label')).toBe('Move');
		expect(grip().querySelector('svg.t-ico')).toBeTruthy();
	});

	it('lifts with Space, moves with the arrows, drops with Space and cancels with Escape', () => {
		const handlers = render();
		const space = press(' ');
		expect(space.defaultPrevented).toBe(true);
		expect(handlers.onlift).toHaveBeenCalledTimes(1);
		expect(grip().getAttribute('aria-pressed')).toBe('true');
		press('ArrowDown');
		press('ArrowUp');
		expect(handlers.onmove.mock.calls).toEqual([[1], [-1]]);
		press(' ');
		expect(handlers.ondrop).toHaveBeenCalledTimes(1);
		expect(grip().getAttribute('aria-pressed')).toBe('false');
		press(' ');
		press('Escape');
		expect(handlers.oncancel).toHaveBeenCalledTimes(1);
		expect(grip().getAttribute('aria-pressed')).toBe('false');
	});

	it('drops with Enter when it is lifted', () => {
		const handlers = render();
		press(' ');
		press('Enter');
		expect(handlers.ondrop).toHaveBeenCalledTimes(1);
	});

	it('moves with the arrows even when it was not lifted, and Escape does nothing then', () => {
		const handlers = render();
		press('ArrowDown');
		press('Escape');
		expect(handlers.onmove).toHaveBeenCalledWith(1);
		expect(handlers.onlift).not.toHaveBeenCalled();
		expect(handlers.oncancel).not.toHaveBeenCalled();
	});

	it('drops when it loses the focus while lifted, but not if the focus comes back at once', async () => {
		const handlers = render();
		grip().focus();
		press(' ');
		grip().blur();
		grip().focus();
		await new Promise((resolve) => setTimeout(resolve));
		expect(handlers.ondrop).not.toHaveBeenCalled();
		grip().blur();
		await new Promise((resolve) => setTimeout(resolve));
		flushSync();
		expect(handlers.ondrop).toHaveBeenCalledTimes(1);
		expect(grip().getAttribute('aria-pressed')).toBe('false');
	});
});

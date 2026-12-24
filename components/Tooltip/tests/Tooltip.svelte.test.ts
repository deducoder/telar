// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Tooltip from '../Tooltip.svelte';

const icon = createRawSnippet(() => ({ render: () => '<svg class="t-ico"></svg>' }));
let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(Tooltip, { target: document.body, props: { label: 'Settings', children: icon, ...props } });
	flushSync();
}

const button = () => document.querySelector('button') as HTMLButtonElement;
const tip = () => document.querySelector('.t-tip') as HTMLElement;
const shown = () => tip().style.visibility === 'visible';

function pointer(type: string, target: Element, pointerType = 'mouse') {
	const event = new MouseEvent(type, { bubbles: type !== 'pointerenter' && type !== 'pointerleave' });
	Object.defineProperty(event, 'pointerType', { value: pointerType });
	target.dispatchEvent(event);
	flushSync();
}

function rects(button: Partial<DOMRect>, tipBox: Partial<DOMRect>) {
	vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
		const box = this.classList.contains('t-tip') ? tipBox : button;
		return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {}, ...box } as DOMRect;
	});
}

beforeEach(() => {
	vi.useFakeTimers();
	Object.defineProperty(window, 'innerWidth', { value: 400, configurable: true });
	rects({ top: 100, bottom: 144, left: 150, right: 194 }, { top: 60, bottom: 92, left: 120, right: 224, width: 104, height: 32 });
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
	vi.restoreAllMocks();
});

describe('Tooltip', () => {
	it('is an icon button named by its label, with the same text in a tooltip that starts hidden', () => {
		setup({ buttonClass: 't-iconbtn' });
		expect(button().getAttribute('aria-label')).toBe('Settings');
		expect(button().classList.contains('t-iconbtn')).toBe(true);
		expect(tip().textContent).toBe('Settings');
		expect(tip().closest('.t-tipwrap')).not.toBeNull();
		expect(shown()).toBe(false);
	});

	it('appears after 500 ms of pointer and goes 100 ms after leaving', () => {
		setup();
		pointer('pointerenter', button());
		vi.advanceTimersByTime(499);
		expect(shown()).toBe(false);
		vi.advanceTimersByTime(1);
		flushSync();
		expect(shown()).toBe(true);
		pointer('pointerleave', button());
		vi.advanceTimersByTime(99);
		expect(shown()).toBe(true);
		vi.advanceTimersByTime(1);
		flushSync();
		expect(shown()).toBe(false);
	});

	it('does not appear when the pointer leaves before 500 ms', () => {
		setup();
		pointer('pointerenter', button());
		vi.advanceTimersByTime(300);
		pointer('pointerleave', button());
		vi.advanceTimersByTime(1000);
		expect(shown()).toBe(false);
	});

	it('lets the pointer pass over the tooltip without closing it', () => {
		setup();
		pointer('pointerenter', button());
		vi.advanceTimersByTime(500);
		flushSync();
		pointer('pointerleave', button());
		vi.advanceTimersByTime(50);
		pointer('pointerenter', tip());
		vi.advanceTimersByTime(1000);
		expect(shown()).toBe(true);
		pointer('pointerleave', tip());
		vi.advanceTimersByTime(100);
		flushSync();
		expect(shown()).toBe(false);
	});

	it('appears at once with the keyboard focus and goes when the focus is lost', () => {
		setup();
		button().focus();
		flushSync();
		expect(shown()).toBe(true);
		button().blur();
		flushSync();
		expect(shown()).toBe(false);
	});

	it('closes with Escape', () => {
		setup();
		button().focus();
		flushSync();
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		flushSync();
		expect(shown()).toBe(false);
	});

	it('appears after a 500 ms touch and goes 1.5 s after the release', () => {
		setup();
		pointer('pointerdown', button(), 'touch');
		vi.advanceTimersByTime(500);
		flushSync();
		expect(shown()).toBe(true);
		pointer('pointerup', button(), 'touch');
		vi.advanceTimersByTime(1499);
		expect(shown()).toBe(true);
		vi.advanceTimersByTime(1);
		flushSync();
		expect(shown()).toBe(false);
	});

	it('does not appear when a touch is released before 500 ms', () => {
		setup();
		pointer('pointerdown', button(), 'touch');
		vi.advanceTimersByTime(200);
		pointer('pointerup', button(), 'touch');
		vi.advanceTimersByTime(3000);
		expect(shown()).toBe(false);
	});

	it('is centered above by default', () => {
		setup();
		button().focus();
		flushSync();
		expect(tip().classList.contains('t-tip--start')).toBe(false);
		expect(tip().classList.contains('t-tip--end')).toBe(false);
		expect(tip().style.top).toBe('');
	});

	it('aligns with the button on the side where it would leave the screen', () => {
		rects({ top: 100, bottom: 144, left: 4, right: 48 }, { top: 60, bottom: 92, left: -30, right: 74, width: 104, height: 32 });
		setup();
		button().focus();
		flushSync();
		expect(tip().classList.contains('t-tip--start')).toBe(true);
		button().blur();
		flushSync();
		rects({ top: 100, bottom: 144, left: 350, right: 394 }, { top: 60, bottom: 92, left: 320, right: 424, width: 104, height: 32 });
		button().focus();
		flushSync();
		expect(tip().classList.contains('t-tip--end')).toBe(true);
	});

	it('goes below when it does not fit above', () => {
		rects({ top: 10, bottom: 54, left: 150, right: 194 }, { top: -30, bottom: 2, left: 120, right: 224, width: 104, height: 32 });
		setup();
		button().focus();
		flushSync();
		expect(tip().style.bottom).toBe('auto');
		expect(tip().style.top).toBe('calc(100% + 8px)');
	});

	it('calls the pointer and focus handlers of the product and still shows and hides', () => {
		const heard: string[] = [];
		const hear = (event: Event) => {
			flushSync();
			heard.push(`${event.type} ${shown()}`);
		};
		setup({ onpointerenter: hear, onpointerleave: hear, onfocus: hear, onblur: hear });
		pointer('pointerenter', button());
		vi.advanceTimersByTime(500);
		flushSync();
		expect(shown()).toBe(true);
		pointer('pointerleave', button());
		vi.advanceTimersByTime(100);
		flushSync();
		expect(shown()).toBe(false);
		button().focus();
		flushSync();
		button().blur();
		flushSync();
		// The piece goes first: the product already finds the tooltip shown on focus and hidden on blur
		expect(heard).toEqual(['pointerenter false', 'pointerleave true', 'focus true', 'blur false']);
	});

	it('calls the touch handlers of the product and still shows and hides', () => {
		const onpointerdown = vi.fn();
		const onpointerup = vi.fn();
		const onpointercancel = vi.fn();
		setup({ onpointerdown, onpointerup, onpointercancel });
		for (const release of ['pointerup', 'pointercancel']) {
			pointer('pointerdown', button(), 'touch');
			vi.advanceTimersByTime(500);
			flushSync();
			expect(shown()).toBe(true);
			pointer(release, button(), 'touch');
			vi.advanceTimersByTime(1500);
			flushSync();
			expect(shown()).toBe(false);
		}
		expect([onpointerdown.mock.calls.length, onpointerup.mock.calls.length, onpointercancel.mock.calls.length]).toEqual([2, 1, 1]);
		// The piece only times a touch, the product hears any pointer
		pointer('pointerdown', button());
		expect(onpointerdown).toHaveBeenCalledTimes(3);
	});
});

// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import ScrollBack from '../ScrollBack.svelte';

let cmp: ReturnType<typeof mount> | undefined;
let callback: (entries: Partial<IntersectionObserverEntry>[]) => void;
const observe = vi.fn();
const disconnect = vi.fn();

beforeEach(() => {
	observe.mockClear();
	disconnect.mockClear();
	window.IntersectionObserver = class {
		constructor(cb: typeof callback) {
			callback = cb;
		}
		observe = observe;
		disconnect = disconnect;
		unobserve() {}
		takeRecords() {
			return [];
		}
	} as never;
});
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	const target = document.createElement('h1');
	document.body.append(target);
	cmp = mount(ScrollBack, {
		target: document.body,
		props: { target, backLabel: 'Back', ...props } as never
	});
	flushSync();
	return target;
}

const scroll = (visible: boolean) => {
	callback([{ isIntersecting: visible }]);
	flushSync();
};
const el = () => document.querySelector<HTMLElement>('.t-float-in')!;

describe('ScrollBack', () => {
	it('watches the element whose leaving the screen brings the button', () => {
		const t = render();
		expect(observe).toHaveBeenCalledWith(t);
	});

	it('is hidden and out of the focus order while the back of the page is in view', () => {
		render();
		expect(el().classList.contains('is-on')).toBe(false);
		expect(el().hasAttribute('inert')).toBe(true);
	});

	it('floats in at the top left when the back leaves the screen, and goes away when it returns', () => {
		render();
		scroll(false);
		expect(el().classList.contains('is-on')).toBe(true);
		expect(el().hasAttribute('inert')).toBe(false);
		scroll(true);
		expect(el().classList.contains('is-on')).toBe(false);
		expect(el().hasAttribute('inert')).toBe(true);
	});

	it('is a float icon button with the label of the product, and tells the product to go back', () => {
		const onback = vi.fn();
		render({ onback });
		const b = el() as HTMLButtonElement;
		expect(b.tagName).toBe('BUTTON');
		expect(b.className).toContain('t-iconbtn t-iconbtn--float');
		expect(b.getAttribute('aria-label')).toBe('Back');
		scroll(false);
		b.click();
		expect(onback).toHaveBeenCalled();
	});

	it('with a title it floats the header with the short title instead, never both', () => {
		render({ title: 'Short title' });
		const h = el();
		expect(h.className).toContain('t-header t-header--float');
		expect(h.querySelector('.ttl')!.textContent).toBe('Short title');
		expect(document.querySelectorAll('.t-float-in')).toHaveLength(1);
		expect(h.querySelector('button.t-iconbtn')!.getAttribute('aria-label')).toBe('Back');
		expect(h.hasAttribute('inert')).toBe(true);
		scroll(false);
		expect(h.hasAttribute('inert')).toBe(false);
	});

	it('stops watching when it goes away', () => {
		render();
		unmount(cmp!);
		cmp = undefined;
		expect(disconnect).toHaveBeenCalled();
	});
});

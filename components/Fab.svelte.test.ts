// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import Fab from './Fab.svelte';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
	Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
});

function render(props: Record<string, unknown> = {}) {
	const state = $state({ hidden: false, ...props });
	cmp = mount(Fab, {
		target: document.body,
		props: {
			label: 'Create',
			icon: 'M0 0',
			...props,
			get hidden() {
				return state.hidden as boolean;
			}
		} as never
	});
	flushSync();
	return state;
}

function scrollTo(y: number, el: EventTarget = window) {
	if (el === window) Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
	else Object.defineProperty(el, 'scrollTop', { value: y, configurable: true });
	el.dispatchEvent(new Event('scroll'));
	flushSync();
}

const fab = () => document.querySelector<HTMLElement>('.t-fab');
const folded = () => fab()!.classList.contains('is-collapsed');

describe('Fab', () => {
	it('is a primary icon button with its label, extended at first', () => {
		render();
		expect(fab()!.tagName).toBe('BUTTON');
		expect(fab()!.className).toContain('t-btn t-btn--primary t-btn--icon t-fab');
		expect(fab()!.querySelector('.lbl')!.textContent).toBe('Create');
		expect(folded()).toBe(false);
	});

	it('keeps its name when folded', () => {
		render();
		expect(fab()!.getAttribute('aria-label')).toBe('Create');
	});

	it('tells the product when it is pressed', () => {
		const onclick = vi.fn();
		render({ onclick });
		fab()!.click();
		expect(onclick).toHaveBeenCalled();
	});

	it('folds after scrolling down more than 24', () => {
		render();
		scrollTo(20);
		expect(folded()).toBe(false);
		scrollTo(30);
		expect(folded()).toBe(true);
	});

	it('extends again when scrolling up', () => {
		render();
		scrollTo(200);
		expect(folded()).toBe(true);
		scrollTo(190);
		expect(folded()).toBe(false);
	});

	it('extends again when it gets to the top', () => {
		render();
		scrollTo(200);
		scrollTo(0);
		expect(folded()).toBe(false);
	});

	it('watches the container the product gives instead of the window', () => {
		const scroller = document.createElement('div');
		render({ scroller });
		scrollTo(100, scroller);
		expect(folded()).toBe(true);
	});

	it('is not drawn while the summary bar is visible', () => {
		const s = render();
		s.hidden = true;
		flushSync();
		expect(fab()).toBeNull();
		s.hidden = false;
		flushSync();
		expect(fab()).toBeTruthy();
	});

	it('sits to the right, 16 above the tab bar when there is one', () => {
		render({ withTabBar: true });
		expect(document.querySelector('.t-fab-wrap')!.classList.contains('t-fab-wrap--tabs')).toBe(true);
		unmount(cmp!);
		document.body.innerHTML = '';
		render();
		expect(document.querySelector('.t-fab-wrap--tabs')).toBeNull();
	});

	it('stops listening when it goes away', () => {
		const spy = vi.spyOn(window, 'removeEventListener');
		render();
		unmount(cmp!);
		cmp = undefined;
		expect(spy).toHaveBeenCalledWith('scroll', expect.any(Function));
	});

	it('with href it is a link with the same look and name', () => {
		render({ href: '/new' });
		expect(fab()!.tagName).toBe('A');
		expect(fab()!.getAttribute('href')).toBe('/new');
		expect(fab()!.hasAttribute('type')).toBe(false);
		expect(fab()!.className).toContain('t-btn t-btn--primary t-btn--icon t-fab');
		expect(fab()!.getAttribute('aria-label')).toBe('Create');
		expect(fab()!.querySelector('.lbl')!.textContent).toBe('Create');
	});

	it('with href it folds on scrolling down and extends on scrolling up like the button', () => {
		render({ href: '/new' });
		scrollTo(100);
		expect(folded()).toBe(true);
		scrollTo(40);
		expect(folded()).toBe(false);
	});
});

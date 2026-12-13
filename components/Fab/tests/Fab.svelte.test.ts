// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync, createRawSnippet } from 'svelte';
import Fab from '../Fab.svelte';
import Layer from '../../Layer/Layer.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
	Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
});

// jsdom has no layout: every test says how tall the content is and how much of it shows.
function measure(content: number, shown: number, el: Element | Window = window) {
	const box = el === window ? document.documentElement : (el as Element);
	Object.defineProperty(box, 'scrollHeight', { value: content, configurable: true });
	Object.defineProperty(box, 'clientHeight', { value: shown, configurable: true });
	if (el === window) Object.defineProperty(window, 'innerHeight', { value: shown, configurable: true });
}
beforeEach(() => measure(3000, 700));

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

	it('stays as it was while a layer is open, which fixes the page where it was, and after it closes', () => {
		render();
		scrollTo(200);
		const layer = mount(Layer, { target: document.body, props: { open: true, label: 'Layer', children: createRawSnippet(() => ({ render: () => '<p>In</p>' })) } });
		flushSync();
		// The body is fixed 200 up: the window says 0
		scrollTo(0);
		expect(folded()).toBe(true);
		unmount(layer);
		flushSync();
		scrollTo(200);
		expect(folded()).toBe(true);
	});

	it('extends again when it gets to the top', () => {
		render();
		scrollTo(200);
		scrollTo(0);
		expect(folded()).toBe(false);
	});

	it('watches the container the product gives instead of the window', () => {
		const scroller = document.createElement('div');
		measure(3000, 700, scroller);
		render({ scroller });
		scrollTo(100, scroller);
		expect(folded()).toBe(true);
	});

	it('stays folded when the list bounces at its end', () => {
		measure(1200, 700);
		render();
		for (const y of [400, 500, 550, 500]) scrollTo(y);
		expect(folded()).toBe(true);
	});

	it('stays folded on that bounce when the browser bar is gone and the window shows more than the document box', () => {
		measure(1300, 700);
		Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
		render();
		for (const y of [400, 500, 560, 500]) scrollTo(y);
		expect(folded()).toBe(true);
	});

	it('stays folded when the window grows at the end and the browser moves the list back', () => {
		measure(1300, 700);
		render();
		scrollTo(400);
		scrollTo(600);
		Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
		scrollTo(500);
		expect(folded()).toBe(true);
	});

	it('stays folded when the container the product gives bounces at its end', () => {
		const scroller = document.createElement('div');
		measure(1200, 700, scroller);
		render({ scroller });
		for (const y of [400, 500, 550, 500]) scrollTo(y, scroller);
		expect(folded()).toBe(true);
	});

	it('extends when scrolling up after the bounce', () => {
		measure(1200, 700);
		render();
		for (const y of [400, 500, 550, 500, 470]) scrollTo(y);
		expect(folded()).toBe(false);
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

describe('Fab, deprecated', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	beforeEach(() => {
		forgetDeprecations();
		warn.mockClear();
	});
	afterEach(() => {
		mode.development = true;
	});

	it('warns once in development that it is deprecated, that create lives in the header and when it is removed', () => {
		render();
		unmount(cmp!);
		render();
		expect(warn).toHaveBeenCalledTimes(1);
		expect(warn.mock.calls[0][0]).toBe('Fab: `Fab` is deprecated, use `TabScreen.actions`: create lives in the header; it is removed in v0.12.0.');
		expect(document.querySelector('.t-fab')).not.toBeNull();
	});

	it('does not warn in production', () => {
		mode.development = false;
		render();
		expect(warn).not.toHaveBeenCalled();
	});
});

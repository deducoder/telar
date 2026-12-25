// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import Layer from '../Layer.svelte';

const content = createRawSnippet(() => ({
	render: () => '<div><button id="first">One</button><button id="last">Two</button></div>'
}));

let mounted: Record<string, unknown> | undefined;
let opener: HTMLButtonElement;

function setup(props: { open: boolean; onclose?: () => void; initial?: () => HTMLElement | undefined }) {
	opener = document.createElement('button');
	document.body.append(opener);
	opener.focus();
	const state = $state(props);
	mounted = mount(Layer, {
		target: document.body,
		props: {
			get open() {
				return state.open;
			},
			set open(value: boolean) {
				state.open = value;
			},
			onclose: props.onclose,
			initial: props.initial,
			label: 'Layer',
			children: content
		}
	});
	flushSync();
	return state;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	document.body.style.overflow = '';
});

const key = (name: string, shift = false) =>
	document.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey: shift, bubbles: true }));

describe('Layer', () => {
	it('renders nothing while closed', () => {
		setup({ open: false });
		expect(document.querySelector('.t-veil')).toBeNull();
		expect(document.querySelector('[role="dialog"]')).toBeNull();
	});

	it.each([
		['what `initial` gives', 'last', 'last'],
		['its first control when it gives nothing', 'none', 'first']
	])('starts the focus on %s', async (_, asks, id) => {
		setup({ open: true, initial: () => document.getElementById(asks) ?? undefined });
		await tick();
		expect(document.activeElement!.id).toBe(id);
	});

	it('closes on Escape', () => {
		const onclose = vi.fn();
		setup({ open: true, onclose });
		key('Escape');
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('closes on a tap on the veil', () => {
		const onclose = vi.fn();
		setup({ open: true, onclose });
		(document.querySelector('.t-veil') as HTMLElement).click();
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('does not close on a tap inside the layer', () => {
		const onclose = vi.fn();
		setup({ open: true, onclose });
		(document.querySelector('#first') as HTMLElement).click();
		expect(onclose).not.toHaveBeenCalled();
	});

	it('moves focus into the layer and traps Tab on its edges', async () => {
		setup({ open: true });
		await tick();
		const first = document.querySelector('#first') as HTMLElement;
		const last = document.querySelector('#last') as HTMLElement;
		expect(document.activeElement).toBe(first);
		last.focus();
		const forward = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
		document.dispatchEvent(forward);
		expect(forward.defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(first);
		const back = new KeyboardEvent('keydown', {
			key: 'Tab',
			shiftKey: true,
			bubbles: true,
			cancelable: true
		});
		document.dispatchEvent(back);
		expect(back.defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(last);
	});

	it('returns focus to the opener once closed', async () => {
		const state = setup({ open: false });
		state.open = true;
		flushSync();
		await tick();
		expect(document.activeElement).not.toBe(opener);
		state.open = false;
		flushSync();
		await tick();
		expect(document.activeElement).toBe(opener);
	});

	it('locks page scroll while open and restores it after', async () => {
		const state = setup({ open: true });
		await tick();
		expect(document.body.style.overflow).toBe('hidden');
		state.open = false;
		flushSync();
		await tick();
		expect(document.body.style.overflow).toBe('');
	});

	describe('the page behind it', () => {
		let scrollTo: ReturnType<typeof vi.fn>;
		beforeEach(() => {
			Object.defineProperty(window, 'scrollY', { configurable: true, value: 330 });
			Object.defineProperty(window, 'scrollX', { configurable: true, value: 0 });
			scrollTo = vi.fn();
			window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
		});
		afterEach(() => {
			delete (window as { scrollY?: number }).scrollY;
			delete (window as { scrollX?: number }).scrollX;
			document.body.removeAttribute('style');
			history.replaceState(null, '', location.pathname);
		});

		it('is fixed where it was while open and returned there on close', async () => {
			document.body.style.position = 'relative';
			const state = setup({ open: true });
			await tick();
			expect(document.body.style.position).toBe('fixed');
			expect(document.body.style.top).toBe('-330px');
			state.open = false;
			flushSync();
			await tick();
			expect(document.body.style.position).toBe('relative');
			expect(document.body.style.top).toBe('');
			expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: 330, behavior: 'instant' });
		});

		it('keeps a page scrolled sideways where it was too', async () => {
			Object.defineProperty(window, 'scrollX', { configurable: true, value: 40 });
			const state = setup({ open: true });
			await tick();
			expect(document.body.style.left).toBe('-40px');
			state.open = false;
			flushSync();
			await tick();
			expect(scrollTo).toHaveBeenCalledWith({ left: 40, top: 330, behavior: 'instant' });
		});

		it('returns the page where it was when the address it was left at is not a place it can read', async () => {
			const state = setup({ open: true });
			await tick();
			location.hash = '#%E0%A4%A';
			state.open = false;
			expect(() => flushSync()).not.toThrow();
			await tick();
			expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: 330, behavior: 'instant' });
		});

		it('goes to the place of the page a link of the layer went to while it was open', async () => {
			document.body.insertAdjacentHTML('beforeend', '<h2 id="far">Far</h2>');
			const far = document.getElementById('far')!;
			far.scrollIntoView = vi.fn();
			const state = setup({ open: true });
			await tick();
			location.hash = '#far';
			state.open = false;
			flushSync();
			await tick();
			expect(far.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant' });
			expect(scrollTo).not.toHaveBeenCalled();
		});

		it('stays fixed until the last of two layers closes', async () => {
			const lower = setup({ open: true });
			const upper = $state({ open: true });
			const second = mount(Layer, {
				target: document.body,
				props: {
					get open() {
						return upper.open;
					},
					label: 'Upper',
					children: content
				}
			});
			flushSync();
			await tick();
			upper.open = false;
			flushSync();
			await tick();
			expect(document.body.style.position).toBe('fixed');
			expect(scrollTo).not.toHaveBeenCalled();
			lower.open = false;
			flushSync();
			await tick();
			expect(document.body.style.position).toBe('');
			expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: 330, behavior: 'instant' });
			unmount(second);
		});
	});

	describe('a finger on it', () => {
		const scrolling = createRawSnippet(() => ({
			render: () =>
				'<div><div class="head" id="head">Head</div><div class="body" id="body" style="overflow:auto"><div class="row" id="row" style="overflow-x:auto"><span id="pill">Pill</span></div><div class="row" id="rtl" style="overflow-x:auto;direction:rtl"><span id="rtl-pill">Pill</span></div><p id="text">Text</p><input id="field" value="A long value" /></div></div>'
		}));

		function open() {
			mounted = mount(Layer, { target: document.body, props: { open: true, label: 'Layer', children: scrolling } });
			flushSync();
		}

		/** A box that can scroll `size` beyond what it shows, along one axis, scrolled to `at`. */
		function scrollable(id: string, axis: 'x' | 'y', size: number, at: number) {
			const box = document.getElementById(id)!;
			const [scroll, client, position] = axis === 'y' ? ['scrollHeight', 'clientHeight', 'scrollTop'] : ['scrollWidth', 'clientWidth', 'scrollLeft'];
			Object.defineProperty(box, scroll, { configurable: true, value: 100 + size });
			Object.defineProperty(box, client, { configurable: true, value: 100 });
			Object.defineProperty(box, position, { configurable: true, value: at });
		}

		const point = (x: number, y: number) => ({ clientX: x, clientY: y });

		/** A touch event of `type` on `target` with a finger at each point; the event, to read whether it was cancelled. */
		function touch(target: Element, type: string, ...points: [number, number][]) {
			const event = new Event(type, { bubbles: true, cancelable: true });
			Object.defineProperty(event, 'touches', { value: points.map(([x, y]) => point(x, y)) });
			target.dispatchEvent(event);
			return event;
		}

		/** A drag from (0, 0) to (dx, dy) with `fingers` on `target`; whether its move was cancelled. */
		function drag(target: Element, dx: number, dy: number, fingers = 1) {
			const at = (x: number, y: number) => Array.from({ length: fingers }, (_, i): [number, number] => [x + i * 40, y]);
			touch(target, 'touchstart', ...at(0, 0));
			return touch(target, 'touchmove', ...at(dx, dy)).defaultPrevented;
		}

		const byId = (id: string) => document.getElementById(id)!;

		it('does not move the page from the veil or the head', () => {
			open();
			scrollable('body', 'y', 400, 100);
			expect(drag(document.querySelector('.t-veil')!, 0, -30)).toBe(true);
			expect(drag(byId('head'), 0, 30)).toBe(true);
		});

		it('scrolls the content of the layer while it can go that way, and not past its ends', () => {
			open();
			scrollable('body', 'y', 400, 100);
			expect(drag(byId('text'), 0, -30)).toBe(false);
			expect(drag(byId('text'), 0, 30)).toBe(false);
			scrollable('body', 'y', 400, 400);
			expect(drag(byId('text'), 0, -30)).toBe(true);
			scrollable('body', 'y', 400, 0);
			expect(drag(byId('text'), 0, 30)).toBe(true);
		});

		it('lets a row that slides sideways slide, with its layer at the top', () => {
			open();
			scrollable('body', 'y', 400, 0);
			scrollable('row', 'x', 300, 0);
			expect(drag(byId('pill'), -40, 4)).toBe(false);
		});

		it('lets a row of a right-to-left page slide back to its start and not past its ends', () => {
			open();
			scrollable('body', 'y', 400, 0);
			// Right to left a box scrolls from 0 at its start, on the right, down to minus what it can scroll
			scrollable('rtl', 'x', 300, -100);
			expect(drag(byId('rtl-pill'), 40, 4)).toBe(false);
			expect(drag(byId('rtl-pill'), -40, 4)).toBe(false);
			scrollable('rtl', 'x', 300, 0);
			expect(drag(byId('rtl-pill'), -40, 4)).toBe(true);
			scrollable('rtl', 'x', 300, -300);
			expect(drag(byId('rtl-pill'), 40, 4)).toBe(true);
		});

		it('leaves a finger that goes sideways on a field alone, to move its caret, its selection or its thumb', () => {
			open();
			scrollable('body', 'y', 400, 0);
			expect(drag(byId('field'), 30, 2)).toBe(false);
			expect(drag(byId('field'), -30, 2)).toBe(false);
			// Down, with its content at the top, it would only carry on to the page
			expect(drag(byId('field'), 0, 30)).toBe(true);
		});

		it('reads a finger left after a pinch from where it is, not from where the pinch began', () => {
			open();
			scrollable('body', 'y', 400, 0);
			const text = byId('text');
			touch(text, 'touchstart', [0, 0], [40, 0]);
			touch(text, 'touchmove', [0, 0], [40, 100]);
			touch(text, 'touchend', [40, 100]);
			// The finger left goes up: the content, at its top, has room below
			expect(touch(text, 'touchmove', [40, 90]).defaultPrevented).toBe(false);
		});

		it('leaves a pinch alone', () => {
			open();
			expect(drag(document.querySelector('.t-veil')!, 0, 30, 2)).toBe(false);
		});

		it('lets the page move again once it closes', () => {
			const state = setup({ open: true });
			state.open = false;
			flushSync();
			expect(drag(document.body, 0, 30)).toBe(false);
		});
	});

	it('exposes the role and label of the layer', () => {
		setup({ open: true });
		const layer = document.querySelector('[role="dialog"]') as HTMLElement;
		expect(layer.getAttribute('aria-modal')).toBe('true');
		expect(layer.getAttribute('aria-label')).toBe('Layer');
	});

	it('focuses the element marked as initial instead of the first one', async () => {
		const marked = createRawSnippet(() => ({
			render: () => '<div><button id="first">One</button><button id="last" data-initial>Two</button></div>'
		}));
		mounted = mount(Layer, { target: document.body, props: { open: true, label: 'Layer', children: marked } });
		flushSync();
		await tick();
		expect(document.activeElement?.id).toBe('last');
	});

	it('lets only the topmost of two open layers react', async () => {
		const lower = vi.fn();
		const upper = vi.fn();
		const body = createRawSnippet(() => ({ render: () => '<button>Inside</button>' }));
		const a = mount(Layer, { target: document.body, props: { open: true, onclose: lower, label: 'Lower', children: body } });
		flushSync();
		const b = mount(Layer, { target: document.body, props: { open: true, onclose: upper, label: 'Upper', children: body } });
		flushSync();
		await tick();
		key('Escape');
		expect(upper).toHaveBeenCalledTimes(1);
		expect(lower).not.toHaveBeenCalled();
		const layers = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"], .t-veil'));
		// The stylesheet anchors layers to the window and orders them (telar.css): no layer sets its own position or z-index.
		for (const layer of layers) {
			expect(layer.style.position).toBe('');
			expect(layer.style.zIndex).toBe('');
		}
		unmount(b);
		unmount(a);
	});

	it('stays open when beforeclose refuses, and closes when it allows', () => {
		const onclose = vi.fn();
		let allow = false;
		const body = createRawSnippet(() => ({ render: () => '<button>Inside</button>' }));
		mounted = mount(Layer, {
			target: document.body,
			props: { open: true, onclose, beforeclose: () => allow, label: 'Layer', children: body }
		});
		flushSync();
		key('Escape');
		(document.querySelector('.t-veil') as HTMLElement).click();
		expect(onclose).not.toHaveBeenCalled();
		expect(document.querySelector('[role="dialog"]')).not.toBeNull();
		allow = true;
		key('Escape');
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('marks the side it enters from', () => {
		const body = createRawSnippet(() => ({ render: () => '<button>Inside</button>' }));
		mounted = mount(Layer, { target: document.body, props: { open: true, from: 'right', label: 'Layer', children: body } });
		flushSync();
		expect(document.querySelector('[role="dialog"]')?.getAttribute('data-from')).toBe('right');
	});
});

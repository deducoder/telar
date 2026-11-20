// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import Layer from './Layer.svelte';

const content = createRawSnippet(() => ({
	render: () => '<div><button id="first">One</button><button id="last">Two</button></div>'
}));

let mounted: Record<string, unknown> | undefined;
let opener: HTMLButtonElement;

function setup(props: { open: boolean; onclose?: () => void }) {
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

	it('lets only the topmost of two open layers react, and puts it above the other', async () => {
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
		const [lowerLayer, upperLayer] = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'));
		expect(Number(upperLayer.style.zIndex)).toBeGreaterThan(Number(lowerLayer.style.zIndex));
		const [lowerVeil, upperVeil] = Array.from(document.querySelectorAll<HTMLElement>('.t-veil'));
		expect(Number(upperVeil.style.zIndex)).toBeGreaterThan(Number(lowerLayer.style.zIndex));
		expect(Number(lowerVeil.style.zIndex)).toBeLessThan(Number(lowerLayer.style.zIndex));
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

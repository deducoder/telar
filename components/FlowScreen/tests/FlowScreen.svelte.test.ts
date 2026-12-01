// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import FlowScreen from '../FlowScreen.svelte';

let mounted: Record<string, unknown> | undefined;
const text = (value: string) => createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));

function viewport(height: number, offsetTop = 0) {
	const target = Object.assign(new EventTarget(), { height, offsetTop });
	Object.defineProperty(window, 'visualViewport', { configurable: true, value: target });
	Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
	return target;
}

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(FlowScreen, { target: document.body, props: { children: text('contenido'), action: text('Continuar'), ...props } as never });
	flushSync();
}
const screen = () => document.querySelector<HTMLElement>('.t-flowscreen')!;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('FlowScreen', () => {
	it('builds the three zones and puts the line of the screen on it', () => {
		setup({ line: 'mid', back: text('atrás'), help: text('ayuda'), foot: text('pie') });
		expect(screen().getAttribute('data-line')).toBe('mid');
		expect(screen().querySelector('.t-flow-top')!.textContent).toContain('atrás');
		expect(screen().querySelector('.t-flow-top')!.textContent).toContain('ayuda');
		expect(screen().querySelector('.t-flow-content')!.textContent).toBe('contenido');
		expect(screen().querySelector('.t-flow-bottom')!.textContent).toContain('Continuar');
		expect(screen().querySelector('.t-flow-bottom')!.textContent).toContain('pie');
	});

	it('has the high line by default', () => {
		setup();
		expect(screen().getAttribute('data-line')).toBeNull();
	});

	it('keeps help on the right even with no back', () => {
		setup({ help: text('ayuda') });
		const top = screen().querySelector('.t-flow-top')!;
		expect(top.children).toHaveLength(2);
		expect(top.children[1].textContent).toBe('ayuda');
	});

	it('reserves the place of the text action when there is none', () => {
		setup();
		expect(screen().querySelector('.t-flow-bottom > .slot')).not.toBeNull();
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ textAction: text('Salir') });
		expect(screen().querySelector('.t-flow-bottom > .slot')).toBeNull();
		expect(screen().querySelector('.t-flow-bottom')!.textContent).toContain('Salir');
	});

	it('goes to the keyboard state when the visual viewport shrinks and comes back when it grows', () => {
		const vv = viewport(800);
		setup();
		expect(screen().classList.contains('is-keyboard')).toBe(false);
		vv.height = 480;
		vv.dispatchEvent(new Event('resize'));
		flushSync();
		expect(screen().classList.contains('is-keyboard')).toBe(true);
		vv.height = 800;
		vv.dispatchEvent(new Event('resize'));
		flushSync();
		expect(screen().classList.contains('is-keyboard')).toBe(false);
	});

	it('keeps the zone below in place with the keyboard', () => {
		const vv = viewport(800);
		setup();
		vv.height = 480;
		vv.dispatchEvent(new Event('resize'));
		flushSync();
		expect(screen().classList.contains('is-keyboard')).toBe(true);
		expect(screen().querySelector<HTMLElement>('.t-flow-bottom')!.style.transform).toBe('');
	});
});

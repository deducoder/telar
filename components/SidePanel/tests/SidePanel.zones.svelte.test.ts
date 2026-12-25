// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import SidePanel from '../SidePanel.svelte';
import { desk } from '../../shared/desktop-state.svelte';

const zone = (id: string) => createRawSnippet(() => ({ render: () => `<div id="${id}">${id}</div>` }));

let mounted: Record<string, unknown>[] = [];

/** A window of `width`, as the queries of the piece read it. */
function viewport(width: number) {
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: width >= Number(/min-width: (\d+)px/.exec(query)?.[1] ?? Infinity), media: query, addEventListener() {}, removeEventListener() {} }));
}

function show(props: Record<string, unknown> = {}) {
	const instance = mount(SidePanel, { target: document.body, props: { label: 'Detail', header: zone('head'), children: zone('content'), footer: zone('foot'), ...props } as never });
	mounted.push(instance);
	flushSync();
	return instance;
}

afterEach(() => {
	for (const instance of mounted.splice(0)) unmount(instance);
	document.body.innerHTML = '';
	vi.unstubAllGlobals();
});

describe('SidePanel with zones', () => {
	it.each([1440, 800, 390])('is a panel with its three zones, in order, and only what the product put in each, at %s', (width) => {
		viewport(width);
		show();
		const panel = document.querySelector('aside')!;
		expect(panel.getAttribute('aria-label')).toBe('Detail');
		expect([...panel.children].map((one) => [one.className, [...one.children].map((inside) => inside.id)])).toEqual([
			['t-sidepanel-head', ['head']],
			['t-sidepanel-body', ['content']],
			['t-sidepanel-foot', ['foot']]
		]);
	});

	it.each([1440, 800, 390])('draws no button of its own at %s, neither the options, nor the view, nor the close, and is no sheet or dialog', (width) => {
		viewport(width);
		show();
		expect(document.querySelectorAll('aside').length).toBe(1);
		expect(document.querySelectorAll('button, .t-sheet, .t-dialog, .t-veil').length).toBe(0);
	});

	it('leaves out the zone the product does not write', () => {
		viewport(1440);
		show({ header: undefined, footer: undefined });
		expect([...document.querySelector('aside')!.children].map((one) => one.className)).toEqual(['t-sidepanel-body']);
	});

	it('folds the navigation while it is open, and neither draws itself nor folds it when it is not', () => {
		viewport(1440);
		const before = desk.panels;
		show();
		expect(desk.panels).toBe(before + 1);
		unmount(mounted.pop()!);
		flushSync();
		expect(desk.panels).toBe(before);
		show({ open: false });
		expect(document.querySelector('aside')).toBeNull();
		expect(desk.panels).toBe(before);
	});
});

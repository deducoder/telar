// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Tabs from '../Tabs.svelte';

const content = (html: string) => createRawSnippet(() => ({ render: () => html }));
const all = [
	{ label: 'Summary', content: content('<p>The summary</p>') },
	{ label: 'Files', content: content('<p><a href="#plan">The files</a></p>') },
	{ label: 'Notes', content: content('<p>The notes</p>') }
];

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	const state = $state({ current: 0, tabs: all, ...props });
	cmp = mount(Tabs, {
		target: document.body,
		props: {
			label: 'Project',
			...props,
			get tabs() {
				return state.tabs;
			},
			get current() {
				return state.current;
			},
			set current(index: number) {
				state.current = index;
			}
		} as never
	});
	flushSync();
	return state;
}

const tabs = () => [...document.querySelectorAll<HTMLElement>('[role="tab"]')];
const panels = () => [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
const shown = () => panels().filter((panel) => !panel.hidden).map((panel) => panel.textContent);
const tap = (index: number) => {
	tabs()[index].click();
	flushSync();
};

describe('Tabs', () => {
	it('shows the content of the current tab and no other', () => {
		render({ current: 1 });
		expect(shown()).toEqual(['The files']);
		expect(tabs().map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
	});

	it('shows the first one when the product says none', () => {
		cmp = mount(Tabs, { target: document.body, props: { label: 'Project', tabs: all } });
		flushSync();
		expect(shown()).toEqual(['The summary']);
	});

	it.each([-1, 3, NaN])('shows the first one when current is %s, which is none of them', (current) => {
		render({ current });
		expect(shown()).toEqual(['The summary']);
		expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
	});

	it('is drawn with one tab too', () => {
		render({ tabs: all.slice(0, 1) });
		expect(tabs().length).toBe(1);
		expect(shown()).toEqual(['The summary']);
	});

	it('shows the content of the tab that is tapped, and tells the product once', () => {
		const onchange = vi.fn();
		const state = render({ onchange });
		tap(2);
		expect(shown()).toEqual(['The notes']);
		expect(state.current).toBe(2);
		expect(onchange.mock.calls).toEqual([[2]]);
	});

	it('says nothing when the current tab is tapped, nor when the product changes it', () => {
		const onchange = vi.fn();
		const state = render({ onchange });
		tap(0);
		state.current = 1;
		flushSync();
		expect(shown()).toEqual(['The files']);
		expect(onchange).not.toHaveBeenCalled();
	});

	it('keeps what was typed in a tab while another one is seen', () => {
		render({ tabs: [{ label: 'Form', content: content('<input />') }, all[1]] });
		document.querySelector('input')!.value = 'Mural';
		tap(1);
		tap(0);
		expect(document.querySelector('input')!.value).toBe('Mural');
	});

	it('draws the segmented control of Telar, with its indicator on the current tab', () => {
		render({ current: 2 });
		const seg = document.querySelector<HTMLElement>('.t-seg')!;
		expect(seg.firstElementChild!.className).toBe('t-seg-ind');
		expect([seg.style.getPropertyValue('--segs'), seg.style.getPropertyValue('--shown')]).toEqual(['3', '2']);
		tap(0);
		expect([seg.style.getPropertyValue('--shown'), seg.dataset.dir]).toEqual(['0', 'l']);
		tap(1);
		expect(seg.dataset.dir).toBe('r');
	});

	it('connects each tab to its content and names the list with the label', () => {
		render();
		expect(document.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe('Project');
		expect(panels().length).toBe(3);
		tabs().forEach((tab, index) => {
			expect(document.getElementById(tab.getAttribute('aria-controls')!)).toBe(panels()[index]);
			expect(document.getElementById(panels()[index].getAttribute('aria-labelledby')!)).toBe(tab);
		});
		expect(document.querySelector('.t-seg-ind')!.getAttribute('aria-hidden')).toBe('true');
	});

	it('lets the keyboard stop on the content that is seen, with something to focus inside or not', () => {
		render();
		expect(panels()[0].getAttribute('tabindex')).toBe('0');
		tap(1);
		expect(panels()[1].getAttribute('tabindex')).toBe('0');
	});
});

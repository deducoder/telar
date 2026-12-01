// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import LinkSelector from '../LinkSelector.svelte';

let cmp: ReturnType<typeof mount> | undefined;

beforeEach(() => {
	window.scrollTo = vi.fn() as never;
	sessionStorage.clear();
});
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

const pages = [
	{ href: '/summary', label: 'Summary' },
	{ href: '/activity', label: 'Activity' },
	{ href: '/settings', label: 'Settings' }
];

function render(props: Record<string, unknown> = {}) {
	cmp = mount(LinkSelector, { target: document.body, props: { label: 'Sections', links: pages, ...props } as never });
	flushSync();
}

const selector = () => document.querySelector<HTMLElement>('.t-seg')!;
const links = () => [...document.querySelectorAll<HTMLAnchorElement>('.t-seg > a')];
const indicator = () => document.querySelector<HTMLElement>('.t-seg-ind');

describe('LinkSelector', () => {
	it('is a labelled nav of links, one per page', () => {
		render({ current: 0 });
		const nav = document.querySelector('nav')!;
		expect(nav.getAttribute('aria-label')).toBe('Sections');
		expect(nav.contains(selector())).toBe(true);
		expect(links().map((a) => [a.textContent!.trim(), a.getAttribute('href')])).toEqual([
			['Summary', '/summary'],
			['Activity', '/activity'],
			['Settings', '/settings']
		]);
	});

	it('marks the link of the page that is seen with its indicator', () => {
		render({ current: 1 });
		expect(links().map((a) => a.getAttribute('aria-current'))).toEqual([null, 'page', null]);
		expect(indicator()).toBeTruthy();
		expect(selector().style.getPropertyValue('--segs')).toBe('3');
		expect(selector().style.getPropertyValue('--shown')).toBe('1');
	});

	it('marks the only link of a selector with one', () => {
		render({ current: 0, links: pages.slice(0, 1) });
		expect(links().map((a) => a.getAttribute('aria-current'))).toEqual(['page']);
		expect(indicator()).toBeTruthy();
		expect(selector().style.getPropertyValue('--segs')).toBe('1');
	});

	it('draws every link although two of them lead to the same address', () => {
		render({ current: 0, links: [...pages, { href: '/summary', label: 'Summary again' }] });
		expect(links().map((a) => a.textContent!.trim())).toEqual(['Summary', 'Activity', 'Settings', 'Summary again']);
	});

	it('has no indicator and marks no link on a page that is none of its links', () => {
		render();
		expect(links().map((a) => a.getAttribute('aria-current'))).toEqual([null, null, null]);
		expect(indicator()).toBeNull();
	});
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import SideNav from '../SideNav.svelte';

let mounted: Record<string, unknown> | undefined;

const groups = [
	{ name: 'General', items: [{ href: '#home', label: 'Home', icon: 'M0 0Z' }, { href: '#requests', label: 'Requests', icon: 'M1 1Z', count: 3, countLabel: '3 pending', current: true }] },
	{ name: 'Settings', items: [{ href: '#config', label: 'Configuration', icon: 'M2 2Z' }] }
];
const account = { href: '#account', label: 'Your account', icon: 'M3 3Z' };

function width(px: number) {
	Object.defineProperty(window, 'innerWidth', { value: px, configurable: true });
}

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(SideNav, {
		target: document.body,
		props: { label: 'Main', name: 'Name', plan: 'Plan', groups, account, collapseLabel: 'Collapse menu', expandLabel: 'Open menu', storageKey: 'nav', ...props }
	});
	flushSync();
}

beforeEach(() => {
	localStorage.clear();
	width(1440);
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('SideNav', () => {
	it('is a nav t-sidenav with the identity first, then the groups and the account at the end', () => {
		setup();
		const nav = document.querySelector('nav.t-sidenav')!;
		expect(nav.getAttribute('aria-label')).toBe('Main');
		expect(Array.from(nav.children).map((c) => c.className || c.tagName)).toEqual([
			't-sidenav-id', 't-sidenav-group', 'A', 'A', 't-sidenav-group', 'A', 't-sidenav-end'
		]);
	});

	it('draws the identity with the name and the plan and no avatar', () => {
		setup();
		const id = document.querySelector('.t-sidenav-id')!;
		expect(id.querySelector('b')?.textContent).toBe('Name');
		expect(id.querySelector('small')?.textContent).toBe('Plan');
		expect(id.querySelector('img')).toBeNull();
	});

	it('draws the account as the last link, marked t-sidenav-end', () => {
		setup();
		const end = document.querySelector('a.t-sidenav-end')!;
		expect(end.getAttribute('href')).toBe('#account');
		expect(end.getAttribute('title')).toBe('Your account');
		expect(end.querySelector('span')?.textContent).toBe('Your account');
	});

	it('marks the current option with aria-current and gives every option its title', () => {
		setup();
		const links = Array.from(document.querySelectorAll('a'));
		expect(links.map((a) => a.getAttribute('aria-current'))).toEqual([null, 'page', null, null]);
		expect(links.map((a) => a.getAttribute('title'))).toEqual(['Home', 'Requests', 'Configuration', 'Your account']);
	});

	it('shows a count as a badge with its sentence for a screen reader', () => {
		setup();
		const badge = document.querySelector('.t-badge')!;
		expect(badge.textContent).toBe('3');
		expect(badge.getAttribute('aria-label')).toBe('3 pending');
	});

	it('is open from 1280 and collapsed between 1024 and 1279 when nothing was chosen', () => {
		width(1280);
		setup();
		expect(document.querySelector('.t-sidenav')!.classList.contains('is-collapsed')).toBe(false);
		unmount(mounted!);
		document.body.innerHTML = '';
		width(1279);
		setup();
		expect(document.querySelector('.t-sidenav')!.classList.contains('is-collapsed')).toBe(true);
	});

	it('uses left_panel_close with its label when open and left_panel_open when collapsed', () => {
		setup();
		const button = () => document.querySelector('.t-sidenav-id > button')!;
		const close = button().querySelector('path')!.getAttribute('d');
		expect(button().getAttribute('aria-label')).toBe('Collapse menu');
		button().dispatchEvent(new MouseEvent('click', { bubbles: true }));
		flushSync();
		expect(document.querySelector('.t-sidenav')!.classList.contains('is-collapsed')).toBe(true);
		expect(button().getAttribute('aria-label')).toBe('Open menu');
		expect(button().querySelector('path')!.getAttribute('d')).not.toBe(close);
		expect(button().getAttribute('aria-expanded')).toBe('false');
	});

	it('remembers the choice for the next time the screen opens', () => {
		setup();
		document.querySelector('.t-sidenav-id > button')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		flushSync();
		expect(localStorage.getItem('nav')).toBe('collapsed');
		unmount(mounted!);
		document.body.innerHTML = '';
		width(1920);
		setup();
		expect(document.querySelector('.t-sidenav')!.classList.contains('is-collapsed')).toBe(true);
	});

	it('does not remember a collapse that the product asks for', () => {
		setup({ collapsed: true });
		expect(document.querySelector('.t-sidenav')!.classList.contains('is-collapsed')).toBe(true);
		expect(localStorage.getItem('nav')).toBeNull();
	});
});

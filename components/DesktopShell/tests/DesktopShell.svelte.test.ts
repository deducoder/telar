// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import DesktopShell from '../DesktopShell.svelte';

let mounted: Record<string, unknown> | undefined;

const part = (tag: string, text: string, cls = '') =>
	createRawSnippet(() => ({ render: () => `<${tag} class="${cls}">${text}</${tag}>` }));

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(DesktopShell, {
		target: document.body,
		props: {
			title: 'Page title',
			nav: part('nav', 'Navigation', 't-sidenav'),
			actions: part('button', 'Action'),
			children: part('div', 'Content', 'content'),
			...props
		}
	});
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('DesktopShell', () => {
	it('says in the language of the product the names of its menu and of its buttons', () => {
		setup({ actions: ['Create', 'Search', 'Share', 'Print'].map((label) => ({ label, icon: 'M0 0Z' })), moreLabel: 'More options', actionsLabel: 'Page actions' });
		expect(document.querySelector('.t-headpill')!.getAttribute('aria-label')).toBe('Page actions');
		expect(document.querySelector('.t-headpill [aria-haspopup]')!.getAttribute('aria-label')).toBe('More options');
	});

	it('renders t-desk with the navigation and t-desk-main as its blocks, in that order', () => {
		setup();
		const desk = document.querySelector('.t-desk')!;
		expect(Array.from(desk.children).map((c) => c.className)).toEqual(['t-sidenav', 't-desk-main']);
	});

	it('puts the title as h1 and the actions in the header, then the content', () => {
		setup();
		const main = document.querySelector('.t-desk-main')!;
		const head = main.querySelector('header.t-appbar')!;
		expect(head.querySelector('h1')?.textContent).toBe('Page title');
		expect(head.querySelector('.t-appbar-acts > button')?.textContent).toBe('Action');
		expect(Array.from(main.children).map((c) => c.className)).toEqual(['t-appbar', 'content']);
	});

	it('leaves the actions out when there are none', () => {
		setup({ actions: undefined });
		expect([...document.querySelectorAll('.t-appbar :is(h1,a,button,.t-appbar-acts)')].map((c) => c.tagName)).toEqual(['H1']);
	});

	it('adds the side panel as the third block only when there is one', () => {
		setup();
		expect(document.querySelector('.t-desk')!.children.length).toBe(2);
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ panel: part('aside', 'Detail', 't-sidepanel') });
		expect(Array.from(document.querySelector('.t-desk')!.children).map((c) => c.className)).toEqual(['t-sidenav', 't-desk-main', 't-sidepanel']);
	});

	it('puts the way back before the title, in the form of each width, when the page was opened from another one', () => {
		setup({ back: { href: '/negocio', label: 'Regresar' } });
		const head = document.querySelector('.t-appbar')!;
		expect(Array.from(head.querySelectorAll('a,h1,button')).map((child) => child.tagName.toLowerCase())).toEqual(['a', 'a', 'button', 'h1']);
		const arrow = head.querySelector<HTMLAnchorElement>('a.t-iconbtn')!;
		expect(arrow.getAttribute('aria-label')).toBe('Regresar');
		expect(head.querySelector('a.t-appbar-from')!.getAttribute('aria-label')).toBe('Regresar');
		expect(arrow.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
	});

	it('has no arrow when no page opened it', () => {
		setup();
		expect(document.querySelector('.t-appbar a')).toBeNull();
	});
});

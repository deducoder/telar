// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import TabScreen from '../TabScreen.svelte';

let mounted: Record<string, unknown> | undefined;
const html = (value: string) => createRawSnippet(() => ({ render: () => value }));
const tabs = ['Inicio', 'Elementos', 'Cuenta'].map((label) => ({ href: `#${label}`, label, icon: 'M0 0Z' }));

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(TabScreen, { target: document.body, props: { title: 'Elementos', tabs, current: 1, label: 'Principal', children: html('<p id="content">Contenido</p>'), ...props } as never });
	flushSync();
}
const screen = () => document.querySelector<HTMLElement>('.t-screen')!;

// The tab bar reads the width of a tablet: jsdom has no media queries.
beforeEach(() => {
	window.matchMedia = ((media: string) => ({ matches: false, media, addEventListener() {}, removeEventListener() {} })) as never;
});
afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('TabScreen', () => {
	it('says in the language of the product the names of its menu and of its buttons', () => {
		setup({ actions: ['Create', 'Search', 'Share', 'Print'].map((label) => ({ label, icon: 'M0 0Z' })), moreLabel: 'More options', actionsLabel: 'Page actions' });
		expect(document.querySelector('.t-headpill')!.getAttribute('aria-label')).toBe('Page actions');
		expect(document.querySelector('.t-headpill [aria-haspopup]')!.getAttribute('aria-label')).toBe('More options');
	});

	it('is a t-screen with its body (the tab header and the content) and the tab bar in its fixed wrap, in that order', () => {
		setup();
		expect(Array.from(screen().children).map((child) => child.className)).toEqual(['t-screen-body', 't-tabbar-wrap']);
		const body = screen().querySelector('.t-screen-body')!;
		expect(body.children[0].matches('header.t-appbar')).toBe(true);
		expect(body.querySelector('h1')!.textContent).toBe('Elementos');
		expect(body.children[1].id).toBe('content');
		const bar = screen().querySelector('.t-tabbar-wrap > nav')!;
		expect(bar.getAttribute('aria-label')).toBe('Principal');
		expect(bar.querySelector('.t-tabbar [aria-current="page"]')!.textContent).toContain('Elementos');
	});

	it('puts create in the header, at the right of the title, and never a floating button', () => {
		setup({ actions: html('<button class="t-iconbtn" aria-label="Crear"></button>') });
		expect(screen().querySelector('header.t-appbar .t-appbar-acts > [aria-label="Crear"]')).not.toBeNull();
		// Nothing floats over the list: the screen is its content and its tab bar, and the body its header and what it was given
		expect([...screen().children].map((child) => child.className)).toEqual(['t-screen-body', 't-tabbar-wrap']);
		expect([...screen().querySelector('.t-screen-body')!.children].map((child) => child.id || child.tagName)).toEqual(['HEADER', 'content']);
	});

	it('puts the summary bar as a child of the screen, between the body and the tab bar, only when it is given', () => {
		setup({ summary: html('<div class="t-sumbar-wrap"></div>') });
		expect(Array.from(screen().children).map((child) => child.className)).toEqual(['t-screen-body', 't-sumbar-wrap', 't-tabbar-wrap']);
	});

	it('puts the back arrow and the actions over the title when it was opened from another page, and keeps its tab marked', () => {
		setup({ back: { href: '/negocio', label: 'Regresar' }, actions: html('<button class="t-iconbtn" aria-label="Crear"></button>') });
		const head = screen().querySelector('.t-screen-body > header.t-appbar')!;
		// In that order: the way back, in its two forms, of which only one is drawn, what can be done and the title
		expect([...head.querySelectorAll('a,button,h1')].map((one) => one.tagName)).toEqual(['A', 'A', 'BUTTON', 'H1']);
		const arrow = head.querySelector<HTMLAnchorElement>('a.t-iconbtn')!;
		expect(arrow.getAttribute('aria-label')).toBe('Regresar');
		expect(arrow.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
		expect(screen().querySelector('.t-tabbar [aria-current="page"]')!.textContent).toContain('Elementos');
	});

	it('has no arrow when no page opened it, with the head of a tab as before', () => {
		setup();
		expect(screen().querySelector('a.t-iconbtn, .t-appbar-back')).toBeNull();
		expect(screen().querySelector('.t-screen-body > header')!.className).toBe('t-appbar');
	});

	it('draws its header and its content and no tab bar with no tabs, current nor label', () => {
		setup({ tabs: undefined, current: undefined, label: undefined });
		expect(Array.from(screen().children).map((child) => child.className)).toEqual(['t-screen-body']);
		expect(screen().querySelector('.t-screen-body > header.t-appbar h1')!.textContent).toBe('Elementos');
		expect(screen().querySelector('.t-screen-body > #content')).not.toBeNull();
		expect(screen().querySelector('nav')).toBeNull();
	});

	it('draws no tab bar with an empty list of tabs, and keeps the summary bar', () => {
		setup({ tabs: [], summary: html('<div class="t-sumbar-wrap"></div>') });
		expect(Array.from(screen().children).map((child) => child.className)).toEqual(['t-screen-body', 't-sumbar-wrap']);
	});
});

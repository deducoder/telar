// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import AppShell from '../AppShell.svelte';

let mounted: Record<string, unknown> | undefined;

const part = (tag: string, text: string, cls = '') => createRawSnippet(() => ({ render: () => `<${tag} class="${cls}">${text}</${tag}>` }));
const tabs = [{ href: '#a', label: 'Inicio', icon: 'M0 0' }];

function setup(props: Record<string, unknown> = {}) {
	window.matchMedia = ((media: string) => ({ matches: false, media, addEventListener() {}, removeEventListener() {} })) as never;
	mounted = mount(AppShell, {
		target: document.body,
		props: { title: 'Elementos', nav: part('nav', 'Navegación', 't-sidenav'), actions: part('button', 'Acción', 't-btn'), children: part('div', 'Contenido', 'content'), tabs, current: 0, label: 'Principal', ...props }
	});
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('AppShell', () => {
	it('says in the language of the product the names of its menu and of its buttons', () => {
		setup({ actions: ['Create', 'Search', 'Share', 'Print'].map((label) => ({ label, icon: 'M0 0Z' })), moreLabel: 'More options', actionsLabel: 'Page actions' });
		expect(document.querySelector('.t-headpill')!.getAttribute('aria-label')).toBe('Page actions');
		expect(document.querySelector('.t-headpill [aria-haspopup]')!.getAttribute('aria-label')).toBe('More options');
	});

	it('writes one frame with the navigation, the body, the panel, the summary and the tab bar, in that order', () => {
		setup({ panel: part('aside', 'Detalle', 't-sidepanel'), summary: part('div', 'Resumen', 't-sumbar-wrap') });
		const app = document.querySelector('.t-app')!;
		expect(app.classList.contains('t-screen')).toBe(true);
		expect(Array.from(app.children).map((c) => c.className)).toEqual(['t-app-nav', 't-screen-body', 't-app-panel', 't-sumbar-wrap', 't-tabbar-wrap']);
		expect(app.querySelector('.t-app-nav > .t-sidenav')).not.toBeNull();
		expect(app.querySelector('.t-app-panel > .t-sidepanel')).not.toBeNull();
	});

	it('puts the title and the actions in the header, then the content, once', () => {
		setup();
		const body = document.querySelector('.t-screen-body')!;
		expect(body.children[0].matches('header.t-appbar')).toBe(true);
		expect(body.querySelector('header h1')!.textContent).toBe('Elementos');
		expect(body.querySelector('header .t-appbar-acts > .t-btn')).not.toBeNull();
		expect(body.children[1].className).toBe('content');
		expect(document.querySelectorAll('.content')).toHaveLength(1);
		expect(document.querySelectorAll('h1')).toHaveLength(1);
	});

	it('puts the back arrow before the title, read as its label', () => {
		setup({ back: { href: '#origen', label: 'Regresar' } });
		const head = document.querySelector('.t-screen-body > header.t-appbar')!;
		const arrow = head.querySelector('a, button, h1')!;
		expect(arrow.matches('a.t-iconbtn')).toBe(true);
		expect(arrow.getAttribute('href')).toBe('#origen');
		expect(arrow.getAttribute('aria-label')).toBe('Regresar');
		expect(arrow.compareDocumentPosition(head.querySelector('h1')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it('leaves out the panel when there is none', () => {
		setup();
		expect(document.querySelector('.t-app-panel')).toBeNull();
	});
});

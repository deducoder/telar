// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Drawer from '../Drawer.svelte';

const text = (html: string) => createRawSnippet(() => ({ render: () => html }));
let mounted: Record<string, unknown> | undefined;

function show(open: boolean) {
	mounted = mount(Drawer, {
		target: document.body,
		props: { open, label: 'Documentación', closeLabel: 'Cerrar', behind: text('<nav><a href="#uno">Uno</a></nav>'), children: text('<main>La página</main>') }
	});
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Drawer', () => {
	it('is only the page while it is closed: no class that moves it, nothing behind it', () => {
		show(false);
		const page = document.querySelector<HTMLElement>('.t-drawer-page')!;
		expect(page.textContent).toBe('La página');
		expect(page.className).toBe('t-drawer-page');
		expect(page.inert).toBe(false);
		expect(document.querySelector('.t-drawer')).toBeNull();
	});

	it('opens what is behind as a dialog with its name, and the edge of the page that closes it', () => {
		show(true);
		const behind = document.querySelector('.t-drawer')!;
		expect([behind.getAttribute('role'), behind.getAttribute('aria-modal'), behind.getAttribute('aria-label')]).toEqual(['dialog', 'true', 'Documentación']);
		expect(behind.querySelector('a')!.textContent).toBe('Uno');
		expect(behind.querySelector('button.t-drawer-edge')!.getAttribute('aria-label')).toBe('Cerrar');
	});
});

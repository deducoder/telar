// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import AddButton from '../AddButton.svelte';

let mounted: Record<string, unknown>[] = [];

function show(props: Record<string, unknown> = {}) {
	mounted.push(mount(AddButton, { target: document.body, props: { label: 'Agregar elemento', ...props } }));
	flushSync();
}

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
});

describe('AddButton', () => {
	it('is a small tertiary with its «+», centered by its row', () => {
		show();
		const button = document.querySelector('.t-add > button')!;
		expect([...button.classList]).toEqual(['t-btn', 't-btn--text', 't-btn--small', 't-btn--icon']);
		expect(button.getAttribute('type')).toBe('button');
		expect(button.querySelector('svg.t-ico')!.getAttribute('aria-hidden')).toBe('true');
		expect(button.textContent!.trim()).toBe('Agregar elemento');
	});

	it('adds with its action when it is touched', () => {
		const onclick = vi.fn();
		show({ onclick });
		document.querySelector<HTMLButtonElement>('.t-add > button')!.click();
		expect(onclick).toHaveBeenCalledTimes(1);
	});

	it('leads to add with a link when it has an address', () => {
		show({ href: '/elementos/nuevo' });
		const link = document.querySelector('.t-add > a')!;
		expect(link.getAttribute('href')).toBe('/elementos/nuevo');
		expect([...link.classList]).toEqual(['t-btn', 't-btn--text', 't-btn--small', 't-btn--icon']);
		expect(document.querySelector('.t-add > button')).toBeNull();
	});

	it('does not add when it is disabled', () => {
		const onclick = vi.fn();
		show({ onclick, disabled: true });
		const button = document.querySelector<HTMLButtonElement>('.t-add > button')!;
		expect(button.disabled).toBe(true);
		button.click();
		expect(onclick).not.toHaveBeenCalled();
	});

	it('does not lead anywhere when it is disabled, even with an address', () => {
		show({ href: '/elementos/nuevo', disabled: true });
		expect(document.querySelector('.t-add > a')).toBeNull();
		expect(document.querySelector<HTMLButtonElement>('.t-add > button')!.disabled).toBe(true);
	});
});

describe('AddButton with a name for screen readers', () => {
	it('shows only its action and gives screen readers the name that says what it adds, as a button and as a link', () => {
		for (const href of [undefined, '/new']) {
			show({ label: 'Agregar', name: 'Agregar elemento', href });
			const add = document.querySelector('.t-add > :is(a, button)')!;
			expect(add.textContent).toBe('Agregar');
			expect(add.getAttribute('aria-label')).toBe('Agregar elemento');
			document.body.innerHTML = '';
		}
	});

	it('has no name of its own without it', () => {
		show();
		expect(document.querySelector('.t-add > button')!.hasAttribute('aria-label')).toBe(false);
	});
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import CardRow from '../CardRow.svelte';

let mounted: Record<string, unknown> | undefined;

const cards = createRawSnippet(() => ({
	render: () => '<div class="t-card t-card--feature" id="one"></div>'
}));

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(CardRow, { target: document.body, props: { label: 'Destacados', children: cards, ...props } });
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('CardRow', () => {
	it('renders the t-cardrow with the card it is given as its child', () => {
		setup();
		const row = document.querySelector('.t-cardrow')!;
		expect(Array.from(row.children).map((c) => c.id)).toEqual(['one']);
	});

	it('slides one card at a time with full, and keeps the featured row without it', () => {
		setup({ full: true });
		expect(document.querySelector('.t-cardrow')!.className).toBe('t-cardrow t-cardrow--full');
		unmount(mounted!);
		setup();
		expect(document.querySelector('.t-cardrow')!.className).toBe('t-cardrow');
	});

	it('holds small selling cards of 144 with small', () => {
		setup({ small: true });
		expect(document.querySelector('.t-cardrow')!.className).toBe('t-cardrow t-cardrow--small');
	});

	it('is a group named by the label of the product that the keyboard can reach', () => {
		setup({ label: 'Más pedidos' });
		const row = document.querySelector('.t-cardrow')!;
		expect(row.getAttribute('role')).toBe('group');
		expect(row.getAttribute('aria-label')).toBe('Más pedidos');
		expect(row.getAttribute('tabindex')).toBe('0');
	});

	it('brings no text of its own', () => {
		setup();
		expect(document.querySelector('.t-cardrow')!.textContent!.trim()).toBe('');
	});
});

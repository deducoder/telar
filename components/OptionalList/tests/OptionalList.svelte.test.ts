// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import OptionalList from '../OptionalList.svelte';

const body = createRawSnippet(() => ({ render: () => '<p class="content">Items</p>' }));
let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(OptionalList, { target: document.body, props: { title: 'Elementos', summary: 'Todos', children: body, ...props } });
	flushSync();
}

const head = () => document.querySelector('button.t-disc') as HTMLButtonElement;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('OptionalList', () => {
	it('uses the Disclosure head with the title and what is chosen in words', () => {
		setup();
		expect(head().querySelector('.t-disc-t')?.textContent).toContain('Elementos');
		expect(head().querySelector('.t-disc-t i')?.textContent).toBe('· Todos');
	});

	it('says what changed in words, not a count in digits', () => {
		setup({ summary: 'Sin dos' });
		expect(head().querySelector('.t-disc-t i')?.textContent).toBe('· Sin dos');
		expect(head().querySelector('.t-disc-t')?.textContent).not.toMatch(/\d/);
	});

	it('starts open without folded', () => {
		setup();
		expect(head().getAttribute('aria-expanded')).toBe('true');
		expect(document.querySelector('.t-disc-body')?.hasAttribute('inert')).toBe(false);
	});

	it('starts folded with folded', () => {
		setup({ folded: true });
		expect(head().getAttribute('aria-expanded')).toBe('false');
		expect(document.querySelector('.t-disc-body')?.hasAttribute('inert')).toBe(true);
	});

	it('opens and folds when the head is tapped', () => {
		setup({ folded: true });
		head().click();
		flushSync();
		expect(head().getAttribute('aria-expanded')).toBe('true');
		head().click();
		flushSync();
		expect(head().getAttribute('aria-expanded')).toBe('false');
	});
});

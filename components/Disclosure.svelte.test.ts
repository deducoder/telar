// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Disclosure from './Disclosure.svelte';

const body = createRawSnippet(() => ({ render: () => '<p class="content">Details</p>' }));
let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(Disclosure, { target: document.body, props: { title: 'Older items', count: 3, children: body, ...props } });
	flushSync();
}

const toggle = () => document.querySelector('button.t-disc') as HTMLButtonElement;
const region = () => document.querySelector('.t-disc-body') as HTMLElement;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Disclosure', () => {
	it('starts closed, always shows its count and makes the whole title a button', () => {
		setup();
		expect(toggle().getAttribute('aria-expanded')).toBe('false');
		expect(toggle().querySelector('.t-disc-t')?.textContent).toContain('Older items');
		expect(toggle().querySelector('.t-disc-t i')?.textContent).toBe('3');
		expect(toggle().getAttribute('aria-controls')).toBe(region().id);
		expect(region().hasAttribute('inert')).toBe(true);
	});

	it('opens and closes with the title and exposes the content', () => {
		setup();
		toggle().click();
		flushSync();
		expect(toggle().getAttribute('aria-expanded')).toBe('true');
		expect(region().hasAttribute('inert')).toBe(false);
		toggle().click();
		flushSync();
		expect(toggle().getAttribute('aria-expanded')).toBe('false');
	});

	it('unfolds with the fold token over the same time the chevron turns', () => {
		setup();
		expect(region().parentElement!.style.gridTemplateRows).toBe('0fr');
		toggle().click();
		flushSync();
		const wrap = region().parentElement!;
		expect(wrap.style.gridTemplateRows).toBe('1fr');
		expect(wrap.style.transition).toContain('var(--ease-fold)');
		expect(wrap.style.transition).toContain('200ms');
	});

	it('remembers its state while the person stays on the screen', () => {
		setup({ id: 'older' });
		toggle().click();
		flushSync();
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ id: 'older' });
		expect(toggle().getAttribute('aria-expanded')).toBe('true');
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ id: 'other' });
		expect(toggle().getAttribute('aria-expanded')).toBe('false');
	});

	it('does not show the count when the product passes none', () => {
		setup({ count: undefined });
		expect(toggle().querySelector('i')).toBeNull();
	});
});

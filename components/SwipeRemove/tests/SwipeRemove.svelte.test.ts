// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import SwipeRemove from '../SwipeRemove.svelte';

let mounted: Record<string, unknown> | undefined;

// jsdom has no media queries: a person who did not ask for less motion
window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;

const line = createRawSnippet(() => ({ render: () => '<div class="t-li" id="line">Elemento dos</div>' }));

function setup() {
	const removed: number[] = [];
	mounted = mount(SwipeRemove, {
		target: document.body,
		props: { removeName: 'Quitar Elemento dos', onremove: () => removed.push(1), children: line }
	});
	flushSync();
	return removed;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
});

describe('SwipeRemove', () => {
	it('draws its card with what the product gives and its action behind it, a button with only its icon whose name says what it removes', () => {
		setup();
		const act = document.querySelector('.t-swipe > button.t-swipe-act')!;
		expect(act.getAttribute('type')).toBe('button');
		expect(act.getAttribute('aria-label')).toBe('Quitar Elemento dos');
		expect(act.textContent?.trim()).toBe('');
		expect([...act.querySelector('.t-swipe-in')!.children].map((one) => one.tagName.toLowerCase())).toEqual(['svg']);
		expect(act.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
		expect(document.querySelector('.t-swipe > .t-swipe-card > #line')).not.toBeNull();
	});

	it('calls onremove when its action is pressed, once the line has left', () => {
		vi.useFakeTimers();
		const removed = setup();
		(document.querySelector('.t-swipe-act') as HTMLButtonElement).click();
		flushSync();
		expect(removed).toEqual([]);
		vi.runOnlyPendingTimers();
		flushSync();
		expect(document.querySelector('.t-swipe-act')!.classList.contains('is-gone')).toBe(true);
		vi.runOnlyPendingTimers();
		expect(removed).toEqual([1]);
	});

	it('takes its card aside when its action takes the focus, and back when it loses it', () => {
		setup();
		const act = document.querySelector('.t-swipe-act') as HTMLButtonElement;
		act.focus();
		flushSync();
		expect((document.querySelector('.t-swipe-card') as HTMLElement).style.translate).toMatch(/^-96px( 0(px)?)?$/);
		act.blur();
		flushSync();
		expect((document.querySelector('.t-swipe-card') as HTMLElement).style.translate).toBe('');
	});
});

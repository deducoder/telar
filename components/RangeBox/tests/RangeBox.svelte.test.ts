// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Nested from './Nested.test.svelte';

let mounted: Record<string, unknown> | undefined;
afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('RangeBox', () => {
	it('gives its box to the piece it holds and to nothing that the piece opens', () => {
		const ontell = vi.fn();
		mounted = mount(Nested, { target: document.body, props: { ontell, wrong: true } });
		flushSync();
		const mine = document.querySelector('#mine')!;
		expect([mine.getAttribute('aria-invalid'), mine.getAttribute('aria-describedby')]).toEqual(['true', 'range-says']);
		expect(document.querySelector('label[for="mine"]')!.className).toBe('t-label t-vh');
		// The field of the panel is one like any other: it draws its name and says its own error, which the range does not hear
		const panel = document.querySelector('#panel')!;
		expect(panel.querySelector('.t-field > .t-label:not(.t-vh)')!.textContent).toBe('Otro');
		expect(panel.querySelector('[role="status"]')!.textContent).toBe('Hasta 20.');
		expect(ontell.mock.calls).toEqual([[undefined]]);
	});
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Fixture from '../../../tests/browser/fixtures/ChipFixture.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Chip that filters', () => {
	it('follows the product, that turns it on, off or changes its text', () => {
		mounted = mount(Fixture, { target: document.body });
		flushSync();
		const change = (next: object) => {
			(window as unknown as { change: (next: object) => void }).change(next);
			flushSync();
		};
		change({ pressed: true });
		expect(document.querySelector('.t-chip')!.getAttribute('aria-pressed')).toBe('true');
		change({ pressed: false, label: 'En pausa' });
		const off = [...document.querySelectorAll('button[aria-pressed="false"]')];
		expect(off.map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim())).toEqual(['En pausa']);
	});
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Divider from '../Divider.svelte';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown> = {}) {
	mounted = mount(Divider, { target: document.body, props: props as never });
	flushSync();
	return document.body.querySelector('hr')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Divider', () => {
	it('is an hr with its class, which a screen reader hears as a separator', () => {
		const line = show();
		expect(line.className).toBe('t-divider');
		// The role of an hr is `separator` by itself: nothing hides it or gives it another
		for (const name of ['role', 'aria-hidden']) expect(line.hasAttribute(name)).toBe(false);
	});

	it('takes the attributes of an hr, and keeps its class', () => {
		const line = show({ id: 'between', 'aria-label': 'Más opciones', 'data-probe': 'yes', class: 'other' });
		expect([line.id, line.getAttribute('aria-label'), line.dataset.probe]).toEqual(['between', 'Más opciones', 'yes']);
		expect(line.className).toBe('t-divider');
	});
});

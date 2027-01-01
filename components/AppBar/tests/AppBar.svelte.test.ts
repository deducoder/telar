// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Fixture from '../../../tests/browser/fixtures/AppBarFixture.svelte';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, string>) {
	mounted = mount(Fixture, { target: document.body, props });
	flushSync();
	return document.querySelector<HTMLElement>('.t-appbar')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('AppBar', () => {
	it('draws no line with an empty list', () => {
		expect(show({ acts: '0' }).querySelectorAll('.t-appbar-row').length).toBe(0);
	});

	it('reads all the way back when its place has no name', () => {
		expect(show({ back: 'yes' }).querySelector('.t-appbar-from')!.textContent!.trim()).toBe('Regresar a Inicio');
	});
});

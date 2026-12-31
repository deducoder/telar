// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Avatar from '../Avatar.svelte';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown>) {
	if (mounted) unmount(mounted);
	mounted = mount(Avatar, { target: document.body, props: props as never });
	flushSync();
	return document.querySelector<HTMLElement>('.t-avatar')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Avatar', () => {
	it('is the initials of the name without a photo, with no image', () => {
		const one = show({ name: 'Ana María Ruiz' });
		expect([one.tagName, one.textContent!.trim()]).toEqual(['SPAN', 'AR']);
		expect(one.querySelector('img, svg')).toBeNull();
	});

	it.each(['55 1234 5678', ''])('is the icon of a person for a name with no letters: "%s"', (name) => {
		const one = show({ name });
		expect(one.textContent!.trim()).toBe('');
		expect(one.querySelectorAll('svg').length).toBe(1);
	});

	it.each(['Luis Mora', '55 1234 5678'])('has the photo over what there is without it: "%s"', (name) => {
		const one = show({ name, src: '/persona.svg' });
		expect([...one.children].map(({ tagName }) => tagName)).toEqual([name === 'Luis Mora' ? 'SPAN' : 'svg', 'IMG']);
		expect(one.querySelector('img')!.getAttribute('src')).toBe('/persona.svg');
	});

	it('goes back to what there is without it when the photo fails', () => {
		const one = show({ name: 'Luis Mora', src: '/no-esta.svg' });
		one.querySelector('img')!.dispatchEvent(new Event('error'));
		flushSync();
		expect(one.querySelector('img')).toBeNull();
		expect(one.textContent!.trim()).toBe('LM');
	});

	it('is of the default size and a circle when nobody says', () => {
		expect(show({ name: 'Ana Ruiz' }).className).toBe('t-avatar');
		expect(show({ name: 'Ana Ruiz', size: 'default' }).className).toBe('t-avatar');
	});
});

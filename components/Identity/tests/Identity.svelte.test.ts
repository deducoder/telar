// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Identity from '../Identity.svelte';

let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(Identity, {
		target: document.body,
		props: { image: '/photo.jpg', alt: 'Photo of Business one', name: 'Business one', line: 'A line that describes it', ...props }
	});
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Identity', () => {
	it('is a t-ident column with the round photo, the name and the line in that order', () => {
		setup();
		const ident = document.querySelector('.t-ident')!;
		expect(Array.from(ident.children).map((c) => c.tagName)).toEqual(['IMG', 'H2', 'P']);
		expect(ident.querySelector('h2')?.textContent).toBe('Business one');
		expect(ident.querySelector('p')?.textContent).toBe('A line that describes it');
	});

	it('shows the photo as a picture with its alternative text, for the public page', () => {
		setup();
		const img = document.querySelector('.t-ident > img')!;
		expect(img.className).toBe('t-ident-img t-img');
		expect(img.getAttribute('src')).toBe('/photo.jpg');
		expect(img.getAttribute('alt')).toBe('Photo of Business one');
	});

	it('marks a logo with t-ident--logo, and a photo without it', () => {
		setup({ logo: true });
		expect(document.querySelector('.t-ident')!.className).toBe('t-ident t-ident--logo');
		unmount(mounted!);
		mounted = undefined;
		setup();
		expect(document.querySelector('.t-ident')!.className).toBe('t-ident');
	});

	it('draws no circle and no picture without a photo: the name, then the line', () => {
		setup({ image: undefined, alt: undefined });
		const ident = document.querySelector('.t-ident')!;
		expect(Array.from(ident.children).map((c) => c.tagName)).toEqual(['H2', 'P']);
		expect(ident.querySelector('img, .t-ident-img')).toBeNull();
	});

	it('leaves the line out when the business has none', () => {
		setup({ line: undefined });
		expect(document.querySelector('.t-ident p')).toBeNull();
	});

	it('puts the round upload where the photo goes when the owner edits it', () => {
		const upload = createRawSnippet(() => ({ render: () => '<button class="t-upload t-upload--round" id="up">Edit</button>' }));
		setup({ upload });
		const ident = document.querySelector('.t-ident')!;
		expect(ident.querySelector('img')).toBeNull();
		expect(ident.firstElementChild?.id).toBe('up');
		expect(ident.querySelector('h2')?.textContent).toBe('Business one');
	});
});

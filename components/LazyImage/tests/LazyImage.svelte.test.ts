// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import LazyImage from '../LazyImage.svelte';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	cmp = mount(LazyImage, { target: document.body, props: { src: 'a.jpg', alt: 'A lake', ...props } as never });
	flushSync();
}

const img = () => document.querySelector<HTMLImageElement>('img');
const skel = () => document.querySelector('.t-skel');
const empty = () => document.querySelector('.t-img--empty');
const fire = (type: 'load' | 'error') => {
	img()!.dispatchEvent(new Event(type));
	flushSync();
};

describe('LazyImage', () => {
	it('is lazy and async by default, with its alt', () => {
		render();
		expect(img()!.getAttribute('loading')).toBe('lazy');
		expect(img()!.getAttribute('decoding')).toBe('async');
		expect(img()!.getAttribute('alt')).toBe('A lake');
		expect(img()!.className).toContain('t-img t-img--4x3');
	});

	it('an image above the fold turns lazy off', () => {
		render({ eager: true });
		expect(img()!.getAttribute('loading')).toBe('eager');
		expect(img()!.getAttribute('decoding')).toBe('async');
	});

	it('keeps the box by its proportion class and shows a skeleton of the same proportion meanwhile', () => {
		render({ ratio: '16x9' });
		expect(img()!.classList.contains('t-img--16x9')).toBe(true);
		expect(skel()).toBeTruthy();
		expect(skel()!.classList.contains('t-img--16x9')).toBe(true);
		expect(skel()!.parentElement!.classList.contains('t-imgwrap')).toBe(true);
		expect(img()!.parentElement).toBe(skel()!.parentElement);
	});

	it('removes the skeleton when the image loads', () => {
		render();
		fire('load');
		expect(skel()).toBeNull();
		expect(img()).toBeTruthy();
	});

	it('when it fails, shows an icon in the same box and no skeleton', () => {
		render({ ratio: '1x1' });
		fire('error');
		expect(img()).toBeNull();
		expect(skel()).toBeNull();
		expect(empty()!.classList.contains('t-img--1x1')).toBe(true);
		expect(empty()!.querySelector('svg.t-ico')).toBeTruthy();
		expect(empty()!.classList.contains('t-img--failed')).toBe(true);
		expect(empty()!.getAttribute('role')).toBe('img');
		expect(empty()!.getAttribute('aria-label')).toBe('A lake');
	});

	it('without an image shows surface-alt with an icon and loads nothing', () => {
		render({ src: undefined });
		expect(img()).toBeNull();
		expect(skel()).toBeNull();
		expect(empty()!.querySelector('svg.t-ico')).toBeTruthy();
		expect(empty()!.classList.contains('t-img--failed')).toBe(false);
	});

	it('starts again when the product gives another image', () => {
		const props = $state({ src: 'a.jpg' });
		cmp = mount(LazyImage, {
			target: document.body,
			props: {
				alt: 'x',
				get src() {
					return props.src;
				}
			} as never
		});
		flushSync();
		fire('error');
		expect(empty()).toBeTruthy();
		props.src = 'b.jpg';
		flushSync();
		expect(img()!.getAttribute('src')).toBe('b.jpg');
		expect(skel()).toBeTruthy();
	});

	it('does not leave the srcset to the component: it passes the product attributes through', () => {
		render({ srcset: 'a.jpg 1x, b.jpg 2x', sizes: '100vw' });
		expect(img()!.getAttribute('srcset')).toBe('a.jpg 1x, b.jpg 2x');
		expect(img()!.getAttribute('sizes')).toBe('100vw');
	});

	it('shows the name of what it shows in the place of a missing photo, hidden from a screen reader, instead of the icon (TELAR-468)', () => {
		render({ src: undefined, name: 'Café de olla' });
		const name = empty()!.querySelector('.t-img-name');
		expect(name?.textContent).toBe('Café de olla');
		expect(name?.getAttribute('aria-hidden')).toBe('true');
		expect(empty()!.querySelector('.t-ico')).toBeNull();
	});

	it('keeps the icon of a missing photo with no name', () => {
		render({ src: undefined });
		expect(empty()!.querySelector('.t-ico')).not.toBeNull();
		expect(empty()!.querySelector('.t-img-name')).toBeNull();
	});

	it('shows the name also when the photo fails to load', () => {
		render({ name: 'Café de olla' });
		fire('error');
		expect(empty()!.querySelector('.t-img-name')?.textContent).toBe('Café de olla');
	});

	it('calls the onload of the product and still leaves the loading state', () => {
		const heard: boolean[] = [];
		render({
			onload: () => {
				flushSync();
				heard.push(!!skel());
			}
		});
		fire('load');
		// The piece goes first: the product already finds the image without its skeleton
		expect(heard).toEqual([false]);
		expect(skel()).toBeNull();
	});

	it('calls the onerror of the product and still shows that it failed', () => {
		const heard: boolean[] = [];
		render({
			onerror: () => {
				flushSync();
				heard.push(!!empty());
			}
		});
		fire('error');
		expect(heard).toEqual([true]);
		expect(empty()!.classList.contains('t-img--failed')).toBe(true);
	});

	it('tries again when the onerror of the product gives a fallback in src', () => {
		const props = $state({ src: 'a.jpg' });
		cmp = mount(LazyImage, {
			target: document.body,
			props: {
				alt: 'x',
				get src() {
					return props.src;
				},
				onerror: () => (props.src = 'fallback.jpg')
			} as never
		});
		flushSync();
		fire('error');
		expect(empty()).toBeNull();
		expect(img()!.getAttribute('src')).toBe('fallback.jpg');
		expect(skel()).toBeTruthy();
		fire('load');
		expect(skel()).toBeNull();
	});
});

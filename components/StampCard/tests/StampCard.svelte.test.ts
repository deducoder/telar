// @vitest-environment jsdom
import { afterEach, describe, expect, it, beforeEach, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import CodeDisplay from '../../CodeDisplay/CodeDisplay.svelte';
import StampCard from '../StampCard.svelte';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown>) {
	mounted = mount(StampCard, { target: document.body, props: props as never });
	flushSync();
	return document.querySelector<HTMLElement>('.t-code--card')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('StampCard', () => {
	it('is one box with the title, the progress line and the stamps, with no QR, no code and no button', () => {
		const card = show({ title: 'Tu tarjeta', progress: '4 de 10', stamps: { total: 10, earned: 4, label: '4 de 10 sellos' } });
		expect(document.querySelectorAll('.t-code')).toHaveLength(1);
		expect([...card.children].map((one) => one.className)).toEqual(['t-code-head', 't-stamps']);
		expect(card.querySelector('h3')!.textContent).toBe('Tu tarjeta');
		expect(card.querySelector('.t-code-head p')!.textContent).toBe('4 de 10');
		expect(card.querySelector('.t-qrtile, .t-qr, .t-code-v, .val, .t-code-l, button, a')).toBeNull();
	});

	it('with a logo shows it first in its head, before the title, with the name a screen reader says', () => {
		const card = show({ title: 'Tu tarjeta', progress: '4 de 10', logo: { src: '/logo.png', alt: 'Café La Esquina' } });
		const head = card.querySelector('.t-code-head')!;
		const logo = head.firstElementChild as HTMLImageElement;
		expect(logo.tagName).toBe('IMG');
		expect(logo.classList.contains('t-code-logo')).toBe(true);
		expect(logo.getAttribute('src')).toBe('/logo.png');
		expect(logo.getAttribute('alt')).toBe('Café La Esquina');
		expect(logo.nextElementSibling!.tagName).toBe('H3');
	});

	it('with no logo has no image', () => {
		expect(show({ title: 'Tu tarjeta', progress: '4 de 10' }).querySelector('img')).toBeNull();
	});

	it('names the group of stamps for a screen reader, as one image', () => {
		const stamps = show({ title: 'Tu tarjeta', stamps: { total: 10, earned: 4, label: '4 de 10 sellos' } }).querySelector('.t-stamps')!;
		expect(stamps.getAttribute('role')).toBe('img');
		expect(stamps.getAttribute('aria-label')).toBe('4 de 10 sellos');
	});

	it('with no stamp earned shows every one pending, numbered, and the last one as the gift', () => {
		const stamps = [...show({ title: 'Tu tarjeta', stamps: { total: 5, earned: 0, label: '0 de 5 sellos' } }).querySelectorAll('.t-stamp')];
		expect(stamps).toHaveLength(5);
		expect(stamps.filter((one) => one.classList.contains('is-on'))).toHaveLength(0);
		expect(stamps.slice(0, 4).map((one) => one.textContent!.trim())).toEqual(['1', '2', '3', '4']);
		expect(stamps[4].className).toBe('t-stamp t-stamp--gift');
		expect(stamps[4].querySelector('svg')).not.toBeNull();
	});

	it('marks the earned ones with a check and, complete, the gift too', () => {
		const stamps = [...show({ title: 'Tu tarjeta', stamps: { total: 5, earned: 5, label: '5 de 5 sellos' } }).querySelectorAll('.t-stamp')];
		expect(stamps.every((one) => one.classList.contains('is-on') && one.querySelector('svg'))).toBe(true);
	});

	it('says that it is paused on the box, and has no progress line or stamps when they are not given', () => {
		const card = show({ title: 'Tu tarjeta', paused: true });
		expect(card.className).toBe('t-code t-code--card is-paused');
		expect([...card.children].map((one) => one.className)).toEqual(['t-code-head']);
		expect(card.querySelector('p')).toBeNull();
	});
});

describe('StampCard, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		forgetDeprecations();
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		warn.mockRestore();
		mode.development = true;
	});

	it('warns once in development that it is removed in v0.16.0, and works the same', () => {
		show({ title: 'Tu tarjeta' });
		unmount(mounted!);
		document.body.innerHTML = '';
		show({ title: 'Tu tarjeta' });
		expect(warn.mock.calls).toEqual([['StampCard: `StampCard` is deprecated; it is removed in v0.16.0.']]);
		expect(document.querySelector('.t-code--card h3')!.textContent).toBe('Tu tarjeta');
	});

	it('does not warn in production', () => {
		mode.development = false;
		show({ title: 'Tu tarjeta' });
		expect(warn).not.toHaveBeenCalled();
	});

	it('still warns when it is drawn alone after a reward card, whose box stays quiet', () => {
		const reward = mount(CodeDisplay, { target: document.body, props: { value: '7F3K', label: 'Your code', qrLabel: 'QR code', copyLabel: 'Copy code', title: 'Tu tarjeta' } });
		flushSync();
		unmount(reward);
		document.body.innerHTML = '';
		show({ title: 'Tu tarjeta' });
		expect(warn.mock.calls.map(([text]) => String(text).split(':')[0])).toEqual(['CodeDisplay', 'StampCard']);
	});
});

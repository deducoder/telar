// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { copyText, leavesApp } from '../hold-menu';

const link = (href: string, hold?: string) => {
	const a = document.createElement('a');
	a.setAttribute('href', href);
	if (hold) a.dataset.hold = hold;
	return a;
};

describe('a link that leaves the app', () => {
	const origin = location.origin;
	it('is one to another site, a phone or a mail', () => {
		for (const href of ['https://example.com/a', 'http://example.com', '//example.com/a', 'tel:+520000000000', 'mailto:a@example.com', 'TEL:123'])
			expect(leavesApp(link(href), origin), href).toBe(true);
	});

	it('is not one to the app, by its path or by its full address, nor one the product kept with the menu of the browser', () => {
		for (const href of ['/item', '#a', '?b=1', `${origin}/item`, 'javascript:void 0', '']) expect(leavesApp(link(href), origin), href).toBe(false);
		expect(leavesApp(link('https://example.com', 'menu'), origin)).toBe(false);
	});
});

describe('what is copied of a link', () => {
	it('is its address, and of a phone or a mail what is pasted', () => {
		expect(copyText('https://example.com/a?b=1')).toBe('https://example.com/a?b=1');
		expect(copyText('tel:+52%20555%20000')).toBe('+52 555 000');
		expect(copyText('mailto:a@example.com?subject=Hi')).toBe('a@example.com');
	});
});

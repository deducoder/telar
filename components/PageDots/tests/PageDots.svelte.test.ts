// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Fixture from '../../../tests/browser/fixtures/PageDotsFixture.svelte';

const show = (count: number) => {
	const target = document.body.appendChild(document.createElement('div'));
	const app = mount(Fixture, { target, props: { count: String(count) } });
	flushSync();
	return { target, done: () => (unmount(app), target.remove()) };
};

describe('PageDots', () => {
	it('draws no dots for a row of one card', () => {
		const { target, done } = show(1);
		expect(target.querySelector('.t-dots')).toBeNull();
		done();
	});

	it('draws one dot per card, hidden from a screen reader, with the first one current and nothing to press', () => {
		const { target, done } = show(3);
		const dots = target.querySelector('.t-dots')!;
		expect(dots.getAttribute('aria-hidden')).toBe('true');
		expect([...dots.querySelectorAll(':scope > span:not([id])')].map((dot) => dot.getAttribute('aria-current'))).toEqual(['true', 'false', 'false']);
		expect(dots.querySelectorAll('button, a, [tabindex]').length).toBe(0);
		done();
	});

	it('tells each card of the row before it its place of how many there are', () => {
		const { target, done } = show(3);
		const said = [...target.querySelectorAll('.slides > *')].map((card) => target.querySelector(`[id="${card.getAttribute('aria-describedby')}"]`)?.textContent);
		expect(said).toEqual(['1 de 3', '2 de 3', '3 de 3']);
		done();
	});

	it('gives no warning of its own under a row of the product, in development', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { done } = show(3);
		expect(warn).not.toHaveBeenCalled();
		done();
		warn.mockRestore();
	});
});

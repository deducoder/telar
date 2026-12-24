// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import RemovedPlace from '../RemovedPlace.svelte';

let mounted: Record<string, unknown>[] = [];
const row = createRawSnippet(() => ({ render: () => '<span>Elemento dos<small>Detalle breve</small></span>' }));

// jsdom has no media queries: a person who did not ask for less motion
window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;

// jsdom does not lay out: nothing changes its size
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;

function show(props: Record<string, unknown> = {}) {
	mounted.push(mount(RemovedPlace, { target: document.body, intro: false, props: { undoLabel: 'Deshacer', undoName: 'Deshacer quitar Elemento dos', removedLabel: 'Quitado', children: row, ...props } }));
	flushSync();
	return document.querySelector('.t-removed')!;
}

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
	vi.useRealTimers();
});

describe('RemovedPlace', () => {
	it('is a row with what was removed out of reach, the state it announces and Deshacer as a small tertiary', () => {
		const place = show();
		expect([...place.classList]).toEqual(['t-row', 't-removed']);
		expect(place.getAttribute('role')).toBe('status');
		const ghost = place.querySelector(':scope > span:first-child')!;
		expect(ghost.getAttribute('aria-hidden')).toBe('true');
		expect(ghost.hasAttribute('inert')).toBe(true);
		expect(place.querySelector('.t-removed-said')!.textContent).toBe('');
		const undo = place.querySelector('button')!;
		expect([...undo.classList]).toEqual(['t-btn', 't-btn--text', 't-btn--small', 't-removed-undo']);
		expect(undo.getAttribute('aria-label')).toBe('Deshacer quitar Elemento dos');
		expect(undo.textContent).toBe('Deshacer');
		expect(undo.hasAttribute('aria-hidden')).toBe(false);
	});

	it('is a card of a grid with Deshacer over its photo', () => {
		const place = show({ shape: 'card' });
		expect([...place.classList]).toEqual(['t-card', 't-card--photo', 't-card--sell', 't-removed']);
		expect(place.querySelector('.t-removed-over > button.t-removed-undo')).not.toBeNull();
	});

	it('is a line of an order with what was removed out of reach and Deshacer at its end, also after a swipe', () => {
		for (const swiped of [false, true]) {
			const place = show({ shape: 'line', swiped });
			expect([...place.classList]).toEqual(['t-li', 't-li--edit', 't-removed']);
			expect(place.querySelector(':scope > span:first-child')!.hasAttribute('inert')).toBe(true);
			expect(place.querySelector(':scope > button.t-removed-undo')!.getAttribute('aria-label')).toBe('Deshacer quitar Elemento dos');
			for (const m of mounted.splice(0)) unmount(m);
		}
	});

	it('brings back what was removed when Deshacer is touched', () => {
		const onundo = vi.fn();
		show({ onundo }).querySelector('button')!.click();
		expect(onundo).toHaveBeenCalledOnce();
	});

	it('closes by itself after 8 s', () => {
		vi.useFakeTimers();
		const onclose = vi.fn();
		show({ onclose });
		vi.advanceTimersByTime(7999);
		expect(onclose).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(onclose).toHaveBeenCalledOnce();
	});

	it('stops its time while a finger is on the list, and gives back what was left but at least 2 s', () => {
		vi.useFakeTimers();
		const onclose = vi.fn();
		show({ onclose });
		vi.advanceTimersByTime(7000);
		document.body.dispatchEvent(new Event('touchstart', { bubbles: true }));
		vi.advanceTimersByTime(60000);
		expect(onclose).not.toHaveBeenCalled();
		window.dispatchEvent(new Event('touchend'));
		vi.advanceTimersByTime(1999);
		expect(onclose).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(onclose).toHaveBeenCalledOnce();
	});

	it('stops its time while the focus is in the list', () => {
		vi.useFakeTimers();
		const onclose = vi.fn();
		const undo = show({ onclose }).querySelector('button')!;
		undo.focus();
		vi.advanceTimersByTime(60000);
		expect(onclose).not.toHaveBeenCalled();
		undo.blur();
		vi.advanceTimersByTime(8000);
		expect(onclose).toHaveBeenCalledOnce();
	});

	it('stops its time while the page is hidden', () => {
		vi.useFakeTimers();
		const onclose = vi.fn();
		const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
		show({ onclose });
		vi.advanceTimersByTime(60000);
		expect(onclose).not.toHaveBeenCalled();
		hidden.mockReturnValue(false);
		document.dispatchEvent(new Event('visibilitychange'));
		vi.advanceTimersByTime(8000);
		expect(onclose).toHaveBeenCalledOnce();
		hidden.mockRestore();
	});

	it('says what was removed on the next frame, once its live region is in the page', async () => {
		const place = show();
		await new Promise((resolve) => requestAnimationFrame(resolve));
		expect(place.querySelector('.t-removed-said')!.textContent).toBe('Quitado');
	});

	it('closes after 8 s on a touch screen, where the list may keep the hover of the tap', () => {
		vi.useFakeTimers();
		const touch = window.matchMedia;
		window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
		const matches = Element.prototype.matches;
		Element.prototype.matches = function (this: Element, selector: string) {
			return selector === ':hover' ? true : matches.call(this, selector);
		};
		try {
			const onclose = vi.fn();
			show({ onclose });
			vi.advanceTimersByTime(8000);
			expect(onclose).toHaveBeenCalledOnce();
		} finally {
			Element.prototype.matches = matches;
			window.matchMedia = touch;
		}
	});
});

describe('the card shape of RemovedPlace, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		forgetDeprecations();
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		warn.mockRestore();
		mode.development = true;
	});

	it('warns once in development that it is removed in v0.16.0, and draws the same', () => {
		show({ shape: 'card' });
		const place = show({ shape: 'card' });
		expect(warn.mock.calls).toEqual([['RemovedPlace: `shape.card` is deprecated; it is removed in v0.16.0.']]);
		expect([...place.classList]).toEqual(['t-card', 't-card--photo', 't-card--sell', 't-removed']);
	});

	it('does not warn of the shapes that stay', () => {
		show();
		show({ shape: 'line' });
		expect(warn).not.toHaveBeenCalled();
	});

	it('does not warn in production', () => {
		mode.development = false;
		show({ shape: 'card' });
		expect(warn).not.toHaveBeenCalled();
	});
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import BottomAction from '../BottomAction.svelte';

let mounted: Record<string, unknown>[] = [];

function show(props: Record<string, unknown> = {}) {
	mounted.push(mount(BottomAction, { target: document.body, props: { label: 'Continuar', ...props } }));
	flushSync();
}

const action = () => document.querySelector<HTMLElement>('.t-actionbar > .t-btn')!;

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
	vi.useRealTimers();
});

describe('BottomAction', () => {
	it('is a block primary inside the bar at the foot, and does its action when touched', () => {
		const onclick = vi.fn();
		show({ onclick });
		expect([...action().classList]).toEqual(['t-btn', 't-btn--primary', 't-btn--block']);
		expect(action().getAttribute('type')).toBe('button');
		expect(action().textContent!.trim()).toBe('Continuar');
		action().click();
		expect(onclick).toHaveBeenCalledTimes(1);
	});

	it('leads to its destination with a link when it has an address', () => {
		show({ href: '/seleccion' });
		expect(action().tagName).toBe('A');
		expect(action().getAttribute('href')).toBe('/seleccion');
	});

	it('looks quiet and still responds, as a link too', () => {
		const onclick = vi.fn();
		show({ onclick, quiet: true });
		expect(action().classList.contains('is-quiet')).toBe(true);
		expect(action().hasAttribute('disabled')).toBe(false);
		action().click();
		expect(onclick).toHaveBeenCalledTimes(1);
		show({ href: '/seleccion', quiet: true });
		expect(document.querySelectorAll('a.t-btn.is-quiet[href="/seleccion"]')).toHaveLength(1);
	});

	it('takes no other tap while it waits, and shows the wait only past 300 ms', () => {
		vi.useFakeTimers();
		const onclick = vi.fn();
		show({ onclick, busy: true, busyLabel: 'Enviando' });
		action().click();
		expect(onclick).not.toHaveBeenCalled();
		expect(action().getAttribute('aria-disabled')).toBe('true');
		expect(action().textContent!.trim()).toBe('Continuar');
		vi.advanceTimersByTime(300);
		flushSync();
		expect(action().classList.contains('is-busy')).toBe(true);
		expect(action().getAttribute('aria-busy')).toBe('true');
		expect(action().querySelector('.t-spin')).not.toBeNull();
		expect([...action().querySelectorAll('.t-btn-faces > :not([aria-hidden="true"])')].map((one) => one.textContent!.trim())).toEqual(['Enviando']);
	});

	it('does not respond when disabled, even with an address', () => {
		const onclick = vi.fn();
		show({ onclick, disabled: true, href: '/seleccion' });
		expect(action().tagName).toBe('BUTTON');
		expect((action() as HTMLButtonElement).disabled).toBe(true);
		action().click();
		expect(onclick).not.toHaveBeenCalled();
	});

	it('carries its icon before the label, hidden from a screen reader', () => {
		show({ icon: 'M0 0h10v10H0z' });
		expect(action().classList.contains('t-btn--icon')).toBe(true);
		expect(action().firstElementChild!.matches('svg.t-ico[aria-hidden="true"]')).toBe(true);
	});
});

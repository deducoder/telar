// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Calendar from '../Calendar.svelte';

let mounted: Record<string, unknown> | undefined;

beforeEach(() => {
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date(2026, 11, 22, 12));
});
afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
});

function draw(props: Record<string, unknown> = {}) {
	const state = $state<Record<string, unknown>>({ value: '2026-12-22', locale: 'es-MX', min: undefined, max: undefined, ...props });
	mounted = mount(Calendar as never, { target: document.body, props: state as never });
	flushSync();
	return state;
}

const days = () => [...document.querySelectorAll<HTMLButtonElement>('[data-day]')];
const day = (value: string) => document.querySelector<HTMLButtonElement>(`[data-day="${value}"]`)!;
const title = () => document.querySelector('.t-cal-title')!.textContent!.trim();

describe('the month of a Calendar', () => {
	it('starts on Monday and always has six weeks, filled with the days of the months next to it', () => {
		for (const [value, first, last, out] of [
			['2026-12-22', '2026-11-30', '2027-01-10', 11],
			['2027-02-10', '2027-02-01', '2027-03-14', 14],
			['2026-08-01', '2026-07-27', '2026-09-06', 11]
		] as const) {
			draw({ value });
			expect(days().length, value).toBe(42);
			expect([days()[0].dataset.day, days()[41].dataset.day], value).toEqual([first, last]);
			expect(document.querySelectorAll('[data-day].is-out').length, value).toBe(out);
			expect(document.querySelectorAll('[role="row"]').length, value).toBe(7);
			unmount(mounted!);
			mounted = undefined;
		}
	});

	it('names its month, its days of the week and each day in the language of the product', () => {
		draw();
		const heads = () => [...document.querySelectorAll('[role="columnheader"]')];
		expect(title()).toBe('Diciembre 2026');
		expect(heads().map((one) => one.textContent)).toEqual(['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']);
		expect(heads()[0].getAttribute('aria-label')).toBe('lunes');
		expect(day('2026-12-22').getAttribute('aria-label')).toBe('martes, 22 de diciembre de 2026');
		unmount(mounted!);
		draw({ locale: 'en-US' });
		expect(title()).toBe('December 2026');
		expect(heads().map((one) => one.textContent)).toEqual(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);
		expect(day('2026-12-22').getAttribute('aria-label')).toBe('Tuesday, December 22, 2026');
	});

	it('marks the chosen day and today, and starts at today without one', () => {
		draw({ value: '2026-12-05' });
		expect(document.querySelector('[aria-selected="true"] [data-day]')).toBe(day('2026-12-05'));
		expect(document.querySelector('[aria-current="date"]')).toBe(day('2026-12-22'));
		expect(days().filter((one) => one.tabIndex === 0)).toEqual([day('2026-12-05')]);
		unmount(mounted!);
		draw({ value: null });
		expect(title()).toBe('Diciembre 2026');
		expect(document.querySelector('[aria-selected="true"]')).toBeNull();
		expect(days().filter((one) => one.tabIndex === 0)).toEqual([day('2026-12-22')]);
	});
});

describe('the days out of min and max', () => {
	it('are shown and cannot be chosen, and the ones at the ends can', () => {
		const picked: string[] = [];
		draw({ min: '2026-12-10', max: '2027-01-02', onpick: (one: string) => picked.push(one) });
		const off = days().filter((one) => one.getAttribute('aria-disabled') === 'true').map((one) => one.dataset.day);
		expect([off.length, off[0], off[9], off[10]]).toEqual([18, '2026-11-30', '2026-12-09', '2027-01-03']);
		for (const one of ['2026-12-09', '2027-01-03', '2026-12-10', '2027-01-02']) day(one).click();
		expect(picked).toEqual(['2026-12-10', '2027-01-02']);
	});

	it('are not where it starts: it goes to the nearest day that can be chosen', () => {
		draw({ value: null, min: '2027-02-10' });
		expect(title()).toBe('Febrero 2027');
		expect(days().filter((one) => one.tabIndex === 0)).toEqual([day('2027-02-10')]);
		unmount(mounted!);
		draw({ value: '2030-01-01', max: '2026-05-20' });
		expect(title()).toBe('Mayo 2026');
	});
});

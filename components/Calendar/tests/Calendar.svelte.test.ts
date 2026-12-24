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
	const state = $state<Record<string, unknown>>({ value: '2026-12-22', locale: 'es-MX', yearsLabel: 'Elegir año', prevLabel: (step: string) => `Antes ${step}`, nextLabel: (step: string) => `Después ${step}`, min: undefined, max: undefined, ...props });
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

const press = (one: HTMLElement) => {
	one.click();
	flushSync();
};
const heading = () => document.querySelector<HTMLButtonElement>('button.t-cal-title')!;
const cells = () => [...document.querySelectorAll<HTMLButtonElement>('[role="gridcell"] button')];
const cell = (said: string) => cells().find((one) => one.textContent === said)!;

describe('the title of a Calendar', () => {
	it('shows 20 years, then the 12 months of the one that is touched, and then its days, without choosing anything', () => {
		const picked: string[] = [];
		draw({ onpick: (one: string) => picked.push(one) });
		expect([heading().getAttribute('aria-expanded'), heading().getAttribute('aria-label')]).toEqual(['false', 'Diciembre 2026, Elegir año']);
		press(heading());
		expect(cells().map((one) => one.textContent)).toEqual(Array.from({ length: 20 }, (_, at) => String(2020 + at)));
		expect([title(), heading().getAttribute('aria-expanded')]).toEqual(['2020 – 2039', 'true']);
		expect(document.querySelector('[aria-selected="true"]')!.textContent).toBe('2026');
		press(cell('2028'));
		expect(title()).toBe('2028');
		expect(cells().map((one) => one.textContent)).toEqual(['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']);
		press(cell('Marzo'));
		expect(title()).toBe('Marzo 2028');
		expect(days().length).toBe(42);
		expect(picked).toEqual([]);
	});

	it('goes back to the days as they were when it is touched again, from the years and from the months', () => {
		draw();
		press(heading());
		press(heading());
		expect(title()).toBe('Diciembre 2026');
		press(heading());
		press(cell('2035'));
		press(heading());
		expect(title()).toBe('Diciembre 2026');
		expect(document.querySelector('[aria-selected="true"] [data-day]')).toBe(day('2026-12-22'));
	});

	it('marks the year and the month of today, and leaves out the ones with no day that can be chosen', () => {
		draw({ min: '2026-11-20', max: '2028-03-10' });
		press(heading());
		const on = () => cells().filter((one) => one.getAttribute('aria-disabled') !== 'true').map((one) => one.textContent);
		expect(document.querySelector('[aria-current="date"]')!.textContent).toBe('2026');
		expect(on()).toEqual(['2026', '2027', '2028']);
		press(cell('2025'));
		expect(title()).toBe('2020 – 2039');
		press(cell('2028'));
		expect(on()).toEqual(['Enero', 'Febrero', 'Marzo']);
		expect(document.querySelector('[aria-current="date"]')).toBeNull();
		press(cell('Junio'));
		expect(title()).toBe('2028');
	});

	it('keeps the focus in the calendar when what had it is gone', () => {
		draw();
		heading().focus();
		press(heading());
		expect(document.activeElement).toBe(heading());
		cell('2028').focus();
		press(cell('2028'));
		expect(document.activeElement!.textContent).toBe('Diciembre');
		press(cell('Diciembre'));
		expect(document.activeElement).toBe(day('2028-12-22'));
	});
});

describe('the arrows of a Calendar', () => {
	const arrow = (side: 'Antes' | 'Después') => document.querySelector<HTMLButtonElement>(`button[aria-label^="${side} "]`)!;
	const names = () => (['Antes', 'Después'] as const).map((side) => arrow(side).getAttribute('aria-label'));

	it('move what the title says: a month, a year or 20 years', () => {
		draw();
		expect(names()).toEqual(['Antes month', 'Después month']);
		press(arrow('Después'));
		expect(title()).toBe('Enero 2027');
		press(arrow('Antes'));
		press(arrow('Antes'));
		expect(title()).toBe('Noviembre 2026');
		press(heading());
		expect(names()).toEqual(['Antes years', 'Después years']);
		press(arrow('Antes'));
		expect(title()).toBe('2000 – 2019');
		press(arrow('Después'));
		press(cell('2030'));
		expect(names()).toEqual(['Antes year', 'Después year']);
		press(arrow('Después'));
		expect(title()).toBe('2031');
		press(heading());
		expect(title()).toBe('Noviembre 2026');
	});

	it('go as far as there is something to choose, and keep the focus when there is no more', () => {
		draw({ value: '2026-12-22', min: '2026-11-25', max: '2027-01-05' });
		arrow('Antes').focus();
		press(arrow('Antes'));
		expect(title()).toBe('Noviembre 2026');
		expect(days().filter((one) => one.tabIndex === 0)).toEqual([day('2026-11-25')]);
		expect([arrow('Antes').getAttribute('aria-disabled'), arrow('Después').getAttribute('aria-disabled')]).toEqual(['true', null]);
		press(arrow('Antes'));
		expect(title()).toBe('Noviembre 2026');
		expect(document.activeElement).toBe(arrow('Antes'));
		press(heading());
		expect([arrow('Antes').getAttribute('aria-disabled'), arrow('Después').getAttribute('aria-disabled')]).toEqual(['true', 'true']);
	});
});

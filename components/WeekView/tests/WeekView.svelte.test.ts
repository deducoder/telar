// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import WeekView from '../WeekView.svelte';

let mounted: Record<string, unknown> | undefined;

const days = [
	{ key: 'mon', weekday: 'Mon', date: '23', today: true, now: 11 * 60 + 45, events: [{ id: 'a', title: 'Event one', time: '10:00 to 11:00', start: 10 * 60, end: 11 * 60 }] },
	{ key: 'tue', weekday: 'Tue', date: '24', events: [{ id: 'b', title: 'Event two', time: '9:30 to 10:30', start: 9 * 60 + 30, end: 10 * 60 + 30 }] },
	{ key: 'sat', weekday: 'Sat', date: '28', off: true, events: [] }
];
const views = [
	{ value: 'day', label: 'Day' },
	{ value: 'week', label: 'Week' },
	{ value: 'month', label: 'Month' }
];

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(WeekView, {
		target: document.body,
		props: { label: 'Week', days, startHour: 9, endHour: 18, title: '23 to 29 November', prevLabel: 'Previous', nextLabel: 'Next', todayLabel: 'Today', viewsLabel: 'Range', views, view: 'week', ...props }
	});
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('WeekView', () => {
	it('renders t-week with a head and a grid of 56px of hours plus a column per day', () => {
		setup();
		const week = document.querySelector('.t-week')!;
		expect(week.getAttribute('aria-label')).toBe('Week');
		expect(Array.from(week.children).map((c) => c.className)).toEqual(['t-week-head', 't-week-grid']);
		expect(document.querySelectorAll('.t-week-head > span').length).toBe(4);
		expect(document.querySelectorAll('.t-week-day').length).toBe(3);
	});

	it('writes the weekday and the date in each head cell and marks today with aria-current', () => {
		setup();
		const cells = Array.from(document.querySelectorAll('.t-week-head > span')).slice(1);
		expect(cells.map((c) => c.textContent)).toEqual(['Mon23', 'Tue24', 'Sat28']);
		expect(cells.map((c) => c.hasAttribute('aria-current'))).toEqual([true, false, false]);
		expect(cells[0].querySelector('b')!.textContent).toBe('23');
	});

	it('lists the hours at the left, 64px apart, the first without a line', () => {
		setup();
		const hours = Array.from(document.querySelectorAll('.t-week-hours > span'));
		expect(hours.map((h) => h.textContent)).toEqual(['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']);
		expect(hours.map((h) => (h as HTMLElement).style.top).slice(0, 3)).toEqual(['0px', '64px', '128px']);
		expect((document.querySelector('.t-week-grid') as HTMLElement).style.height).toBe('576px');
		expect(document.querySelectorAll('.t-week-day')[0].querySelectorAll('hr').length).toBe(8);
		expect((document.querySelector('.t-week-day hr') as HTMLElement).style.top).toBe('64px');
	});

	it('marks the weekend day as off', () => {
		setup();
		expect(Array.from(document.querySelectorAll('.t-week-day')).map((d) => d.classList.contains('is-off'))).toEqual([false, false, true]);
	});

	it('places each event by its start and end, with the title and the time', () => {
		setup();
		const ev = document.querySelector('.t-week-ev') as HTMLElement;
		expect(ev.style.top).toBe('66px');
		expect(ev.style.height).toBe('60px');
		expect(ev.querySelector('b')!.textContent).toBe('Event one');
		expect(ev.querySelector('small')!.textContent).toBe('10:00 to 11:00');
		const second = document.querySelectorAll('.t-week-day')[1].querySelector('.t-week-ev') as HTMLElement;
		expect(second.style.top).toBe('34px');
	});

	it('puts the current time line only in the day that has it', () => {
		setup();
		const now = document.querySelectorAll('.t-week-now');
		expect(now.length).toBe(1);
		expect(document.querySelectorAll('.t-week-day')[0].contains(now[0])).toBe(true);
		expect((now[0] as HTMLElement).style.top).toBe('176px');
	});

	it('shows the title between the arrows and Today, then the views at the end', () => {
		setup();
		const bar = document.querySelector('.t-toolbar')!;
		expect(bar.querySelector('[aria-label="Previous"]')).not.toBeNull();
		expect(bar.querySelector('[aria-label="Next"]')).not.toBeNull();
		expect(bar.textContent).toContain('23 to 29 November');
		expect(bar.querySelector('.t-pill')!.textContent).toBe('Today');
		expect(Array.from(bar.children).at(-2)!.className).toBe('t-toolbar-end');
		expect(bar.querySelector('.t-seg')!.getAttribute('aria-label')).toBe('Range');
	});

	it('reports the arrows and Today', () => {
		const onprev = vi.fn(), onnext = vi.fn(), ontoday = vi.fn();
		setup({ onprev, onnext, ontoday });
		(document.querySelector('[aria-label="Previous"]') as HTMLElement).click();
		(document.querySelector('[aria-label="Next"]') as HTMLElement).click();
		(document.querySelector('.t-pill') as HTMLElement).click();
		expect([onprev.mock.calls.length, onnext.mock.calls.length, ontoday.mock.calls.length]).toEqual([1, 1, 1]);
	});

	it('changes the view with the segmented control and reports it', () => {
		const onview = vi.fn();
		setup({ onview });
		const buttons = Array.from(document.querySelectorAll('.t-seg > button')) as HTMLElement[];
		expect(buttons.map((b) => b.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
		buttons[2].click();
		flushSync();
		expect(onview).toHaveBeenCalledWith('month');
		expect(Array.from(document.querySelectorAll('.t-seg > button')).map((b) => b.getAttribute('aria-checked'))).toEqual(['false', 'false', 'true']);
	});
});

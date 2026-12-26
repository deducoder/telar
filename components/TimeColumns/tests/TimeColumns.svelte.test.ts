// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import TimeColumns from '../TimeColumns.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

function draw(props: Record<string, unknown> = {}) {
	mounted = mount(TimeColumns, { target: document.body, props: { value: '10:30', step: 1, hourCycle: 24, hourLabel: 'Hora', minuteLabel: 'Minuto', ...props } as never });
	flushSync();
}

const columns = () => [...document.querySelectorAll('[role="spinbutton"]')];
const said = () => columns().map((one) => ['aria-label', 'aria-valuenow', 'aria-valuetext'].map((name) => one.getAttribute(name)));

describe('the columns of a time for a screen reader', () => {
	it('are two that say their name and what is chosen, and none of their rows', () => {
		draw();
		expect(said()).toEqual([['Hora', '10', '10'], ['Minuto', '30', '30']]);
		expect(columns().every((one) => (one as HTMLElement).tabIndex === 0 && one.children.length === 1 && one.firstElementChild!.getAttribute('aria-hidden') === 'true')).toBe(true);
	});

	it('say the hour with its am or its pm in 12 hours', () => {
		draw({ value: '17:05', hourCycle: 12 });
		expect(said()).toEqual([['Hora', '17', '5 pm'], ['Minuto', '5', '05']]);
	});
});

describe('the times of the columns', () => {
	it('are the 24 hours without limits, and the minutes of the step', () => {
		draw({ step: 15 });
		const [hours, minutes] = columns().map((one) => [...new Set([...one.querySelectorAll('.t-times-rows > *')].map((row) => row.textContent!))]);
		expect(hours).toEqual(Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')));
		expect(minutes).toEqual(['00', '15', '30', '45']);
	});
});

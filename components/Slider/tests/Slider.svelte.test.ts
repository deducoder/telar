// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import SliderFixture from '../../../tests/browser/fixtures/SliderFixture.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

/** A Slider with what a product passes to it, in place of the one there was. */
function draw(given: object, unit = '') {
	if (mounted) unmount(mounted);
	mounted = mount(SliderFixture, { target: document.body, props: { given: JSON.stringify(given), unit } });
	flushSync();
}

const slider = () => document.querySelector<HTMLInputElement>('input[type="range"]')!;
const button = (name: string) => document.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;

describe('what a Slider says', () => {
	it.each([
		[{ value: 1250, max: 5000, type: 'money', decimals: 0 }, '$1,250'],
		[{ value: 15, type: 'percent' }, '15\u00a0%'],
		[{ value: 12500, max: 20000 }, '12,500'],
		[{ value: 2.24, max: 4, step: 'any', decimals: 1 }, '2.2'],
		[{ value: 2.24, max: 4, step: 'any', decimals: 1 }, '2.2 ×', '×']
	])('writes its value as Field does: %j', (given, wanted, unit = '') => {
		draw(given, unit);
		expect(document.querySelector('.t-slider-value')!.textContent).toBe(wanted);
		expect(slider().getAttribute('aria-valuetext')).toBe(wanted);
	});

	it('says under it its help or, in its place, what is wrong', () => {
		draw({ value: 20, help: 'Desde tu casa.' });
		const heard = () => document.getElementById(slider().getAttribute('aria-describedby') ?? '')?.textContent;
		expect(heard()).toBe('Desde tu casa.');
		(window as any).change({ error: 'Ahí no llegamos.' });
		flushSync();
		expect(heard()).toBe('Ahí no llegamos.');
		expect(slider().getAttribute('aria-invalid')).toBe('true');
	});
});

describe('the buttons of a Slider', () => {
	it.each([
		['to the next step from between two', { step: 'any', min: 0, max: 4, value: 1.5 }, 1.6],
		['through a list', { values: [5, 15, 30], value: 5 }, 15],
		['keeping the decimals of its steps', { max: 1, step: 0.1, value: 0.2 }, 0.3]
	])('go %s', (_, given, wanted) => {
		draw({ ...given, buttons: true });
		button('Más').click();
		flushSync();
		expect(JSON.parse(document.querySelector('#value')!.textContent!)).toBe(wanted);
	});
});

describe('the marks of a Slider', () => {
	it('are none where they would be a line, or with any step', () => {
		for (const given of [{ max: 100000, value: 5 }, { step: 'any', value: 5 }]) {
			draw({ ...given, marks: true });
			expect(document.querySelectorAll('.t-slider-draw')).toHaveLength(1);
			expect(document.querySelectorAll('.t-slider-mark')).toHaveLength(0);
		}
	});
});

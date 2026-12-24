// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Meter from '../Meter.svelte';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown>) {
	mounted = mount(Meter, { target: document.body, props: props as never });
	flushSync();
	return document.querySelector<HTMLElement>('.t-meter')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

const width = (meter: HTMLElement) => meter.querySelector<HTMLElement>('.track > i')!.style.width;

describe('Meter', () => {
	it('says what it measures and how much there is, as the product writes it, over a bar as full', () => {
		const meter = show({ label: 'Elementos', value: 32, max: 50, valueLabel: '32 de 50' });
		expect([...meter.querySelectorAll('span > span')].map((one) => one.textContent)).toEqual(['Elementos', '32 de 50']);
		expect(width(meter)).toBe('64%');
	});

	it('is a meter for a screen reader, with its name, its value, its total and how it is read, said once', () => {
		const meter = show({ label: 'Elementos', value: 32, max: 50, valueLabel: '32 de 50' });
		expect(Object.fromEntries(['role', 'aria-label', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax', 'aria-valuetext'].map((name) => [name, meter.getAttribute(name)]))).toEqual({
			role: 'meter',
			'aria-label': 'Elementos',
			'aria-valuenow': '32',
			'aria-valuemin': '0',
			'aria-valuemax': '50',
			'aria-valuetext': '32 de 50'
		});
		expect([...meter.children].map((one) => one.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
	});

	it('is full only when it reaches its total, and carries no tone nor symbol then', () => {
		expect(show({ label: 'Fotos', value: 49, max: 50, valueLabel: '49 de 50' }).className).toBe('t-meter');
		unmount(mounted!);
		const full = show({ label: 'Fotos', value: 50, max: 50, valueLabel: '50 de 50' });
		expect(full.className).toBe('t-meter is-full');
		expect(full.querySelector('svg')).toBeNull();
	});

	it.each([
		['over its total', 60, 50, '100%', '50', true],
		['under zero', -5, 50, '0%', '0', false],
		['of a total of nothing', 0, 0, '0%', '0', false],
		['with a value that is not a number', NaN, 50, '0%', '0', false]
	])('keeps its bar inside its track %s', (_, value, max, wide, now, full) => {
		const meter = show({ label: 'Fotos', value, max, valueLabel: 'x' });
		expect([width(meter), meter.getAttribute('aria-valuenow'), meter.classList.contains('is-full')]).toEqual([wide, now, full]);
	});

	it.each([-5, 0, NaN, Infinity, undefined])('is empty, of a total of nothing, when its total is %s', (max) => {
		const meter = show({ label: 'Fotos', value: 20, max, valueLabel: 'x' });
		expect([width(meter), meter.className, ...['valuenow', 'valuemin', 'valuemax'].map((name) => meter.getAttribute(`aria-${name}`))]).toEqual(['0%', 't-meter', '0', '0', '0']);
	});
});

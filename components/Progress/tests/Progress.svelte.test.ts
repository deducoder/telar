// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Progress from '../Progress.svelte';
import { STATUS_SYMBOLS, symbolMarkup, type Status } from '../../shared/status';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown>) {
	if (mounted) unmount(mounted);
	mounted = mount(Progress, { target: document.body, props: props as never });
	flushSync();
	return document.querySelector<HTMLElement>('.t-progress')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

/** Draws a status as the component must, to tell which one a symbol is. */
const drawn = (status: Status) => {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.innerHTML = symbolMarkup(status);
	return STATUS_SYMBOLS[status].viewBox + svg.innerHTML;
};
const symbol = (one: HTMLElement) => {
	const svg = one.querySelector('svg');
	return svg && svg.getAttribute('viewBox') + svg.innerHTML;
};
const texts = (one: HTMLElement) => [...one.querySelectorAll('span > span')].map((span) => span.textContent!.trim());
const fill = (one: HTMLElement) => one.querySelector<HTMLElement>('.track > i')!.style.getPropertyValue('--v');
const tone = (one: HTMLElement) => one.className.match(/t-progress--(info|success|danger)/g);
const said = (one: HTMLElement) => Object.fromEntries(['role', 'aria-label', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax', 'aria-valuetext'].map((name) => [name.replace('aria-', ''), one.getAttribute(name)]));

const upload = { label: 'Subiendo 3 fotos', value: 64, valueLabel: '64 %' };

describe('Progress', () => {
	it('says what goes on and how far it is, and fills its bar as far', () => {
		const one = show(upload);
		expect(texts(one)).toEqual(['Subiendo 3 fotos', '64 %']);
		expect(fill(one)).toBe('64%');
		expect(fill(show({ label: 'Subiendo', value: 3, max: 4, valueLabel: '3 de 4' }))).toBe('75%');
	});

	it('is info while it goes on, success at its end and danger with an error, each with its symbol', () => {
		const going = show(upload);
		expect([tone(going), symbol(going)]).toEqual([['t-progress--info'], null]);
		const done = show({ label: '3 fotos', value: 100, valueLabel: 'Listo' });
		expect([tone(done), symbol(done), texts(done)[1]]).toEqual([['t-progress--success'], drawn('done'), 'Listo']);
		const failed = show({ ...upload, error: 'Se detuvo' });
		expect([tone(failed), symbol(failed)]).toEqual([['t-progress--danger'], drawn('failed')]);
	});

	it('ends where it is told to, not only at 100', () => {
		const done = show({ label: '4 fotos', value: 4, max: 4, valueLabel: 'Listo' });
		expect([tone(done), symbol(done), fill(done), said(done).valuemax]).toEqual([['t-progress--success'], drawn('done'), '100%', '4']);
		expect(tone(show({ label: 'Subiendo', value: 100, max: 400 }))).toEqual(['t-progress--info']);
	});

	it('says the error in the place of its value and stays where it was, even at its end', () => {
		const failed = show({ ...upload, error: 'Se detuvo' });
		expect([texts(failed), fill(failed)]).toEqual([['Subiendo 3 fotos', 'Se detuvo'], '64%']);
		expect(tone(show({ ...upload, value: 100, error: 'Se detuvo' }))).toEqual(['t-progress--danger']);
	});

	it('brings no text of its own', () => {
		expect(texts(show({ label: 'Subiendo', value: 20 }))).toEqual(['Subiendo']);
		expect(show({ label: 'Subiendo', value: 100 }).textContent!.trim()).toBe('Subiendo');
	});

	it('is a progressbar for a screen reader, with its name, its value and how it is read, said once', () => {
		expect(said(show(upload))).toEqual({ role: 'progressbar', label: 'Subiendo 3 fotos', valuenow: '64', valuemin: '0', valuemax: '100', valuetext: '64 %' });
		expect(said(show({ ...upload, error: 'Se detuvo' }))).toMatchObject({ valuenow: '64', valuetext: 'Se detuvo' });
		expect(said(show({ label: 'Subiendo', value: 20 })).valuetext).toBeNull();
		expect([...show(upload).children].map((one) => one.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
	});

	it.each([
		['over its end', 120, 100, '100%', '100', 'success'],
		['under zero', -5, 100, '0%', '0', 'info'],
		['to an end of nothing', 0, 0, '0%', '0', 'info'],
		['with a value that is not a number', NaN, 100, '0%', '0', 'info']
	])('keeps its bar inside its track %s', (_, value, max, wide, now, is) => {
		const one = show({ label: 'Subiendo', value, max });
		expect([fill(one), one.getAttribute('aria-valuenow'), tone(one)]).toEqual([wide, now, [`t-progress--${is}`]]);
	});

	it.each([-5, 0, NaN, Infinity, null])('is empty, to an end of nothing, when its end is %s', (max) => {
		const one = show({ label: 'Subiendo', value: 20, max });
		expect([fill(one), tone(one), said(one)]).toEqual(['0%', ['t-progress--info'], { role: 'progressbar', label: 'Subiendo', valuenow: '0', valuemin: '0', valuemax: '0', valuetext: null }]);
	});

	it.each([undefined, null])('does not say how far it is when its value is %s, and its text can still explain it', (value) => {
		const one = show({ label: 'Preparando tu archivo', value });
		expect(said(one)).toEqual({ role: 'progressbar', label: 'Preparando tu archivo', valuenow: null, valuemin: null, valuemax: null, valuetext: null });
		expect([tone(one), symbol(one), texts(one), one.classList.contains('t-progress--unknown')]).toEqual([['t-progress--info'], null, ['Preparando tu archivo'], true]);
		expect(said(show({ label: 'Preparando tu archivo', value, valueLabel: 'Tarda unos minutos' })).valuetext).toBe('Tarda unos minutos');
		expect(show(upload).classList.contains('t-progress--unknown')).toBe(false);
	});
});

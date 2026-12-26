// @vitest-environment jsdom
import { afterEach, describe, expect, it, beforeEach, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import Tracker from '../Tracker.svelte';

let mounted: Record<string, unknown> | undefined;
const base = {
	href: '/estado',
	label: 'Ver estado',
	status: 'En proceso',
	code: '7F3K',
	steps: ['Recibido', 'En proceso', 'Listo', 'Entregado'],
	step: 1,
	stepsLabel: 'Paso 2 de 4: En proceso'
};

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(Tracker, { target: document.body, props: { ...base, ...props } as never });
	flushSync();
}
const link = () => document.querySelector<HTMLAnchorElement>('a.t-tracker')!;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Tracker', () => {
	it('is one link whose whole pill opens the process, with the status, the code and the compact steps', () => {
		setup();
		expect(link().getAttribute('href')).toBe('/estado');
		expect(link().getAttribute('aria-label')).toBe('Ver estado');
		expect(link().querySelector('.t-tracker-r > b')!.textContent).toBe('En proceso');
		expect(link().querySelector('.t-tracker-r > .code')!.textContent).toBe('7F3K');
		const steps = link().querySelector('ol.t-steps.t-steps--compact')!;
		expect(steps.getAttribute('aria-label')).toBe('Paso 2 de 4: En proceso');
		expect([...steps.children].map((li) => li.className)).toEqual(['done', 'now', '', '']);
		expect(link().querySelector('button')).toBeNull();
		expect(link().querySelector(':scope > svg.t-ico')).not.toBeNull();
	});

	it('goes in its own zone above the bottom unless it is put inside the one of the summary bar', () => {
		setup();
		expect(document.querySelector('.t-sumbar-wrap > a.t-tracker')).not.toBeNull();
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ inline: true });
		expect(document.querySelector('.t-sumbar-wrap')).toBeNull();
		expect(document.querySelector('a.t-tracker')).not.toBeNull();
	});

	it('only changes the status text when the process is ready', () => {
		setup({ ready: true, status: 'Listo para recoger', step: 2, stepsLabel: 'Paso 3 de 4: Listo' });
		expect(link().classList.contains('is-ready')).toBe(true);
		expect(link().querySelector('b')!.textContent).toBe('Listo para recoger');
		expect(link().querySelectorAll('svg').length).toBe(1);
	});

	it('says how many are in progress with a count below, and opens the history', () => {
		setup({ many: { title: '2 en curso', detail: '1 listo · 1 en proceso' }, href: '/historial' });
		expect(link().classList.contains('is-many')).toBe(true);
		expect(link().getAttribute('href')).toBe('/historial');
		expect(link().querySelector('.t-tracker-r > b')!.textContent).toBe('2 en curso');
		expect(link().querySelector('small')!.textContent).toBe('1 listo · 1 en proceso');
		expect(link().querySelector('.t-steps')).toBeNull();
		expect(link().querySelector('.code')).toBeNull();
	});
});

describe('Tracker, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		forgetDeprecations();
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		warn.mockRestore();
		mode.development = true;
	});

	it('warns once in development that it is removed in v0.16.0, and works the same', () => {
		setup();
		unmount(mounted!);
		document.body.innerHTML = '';
		setup();
		expect(warn.mock.calls).toEqual([['Tracker: `Tracker` is deprecated, use `Steps`; it is removed in v0.16.0.']]);
		expect(link().getAttribute('href')).toBe('/estado');
	});

	it('does not warn in production', () => {
		mode.development = false;
		setup();
		expect(warn).not.toHaveBeenCalled();
	});
});

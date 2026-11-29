// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import TimeLeft from '../TimeLeft.svelte';

let mounted: Record<string, unknown> | undefined;

function setup(minutes: number) {
	const props = $state({
		minutes,
		warnAt: 5,
		label: (m: number) => `${m} min`,
		announce: (m: number) => `Quedan ${m} minutos`,
		expiredLabel: 'Venció'
	});
	mounted = mount(TimeLeft, { target: document.body, props: props as never });
	flushSync();
	return props;
}
const badge = () => document.querySelector<HTMLElement>('.t-badge')!;
const status = () => document.querySelector<HTMLElement>('[role="status"]');

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('TimeLeft', () => {
	it('runs as a neutral badge with the clock and the minutes left', () => {
		setup(12);
		expect(badge().getAttribute('role')).toBe('timer');
		expect(badge().className).toBe('t-badge');
		expect(badge().querySelector('svg.t-ico')).not.toBeNull();
		expect(badge().textContent!.trim()).toBe('12 min');
	});

	it('turns into a warning badge when the product threshold is reached and announces it once', () => {
		const props = setup(6);
		expect(badge().className).toBe('t-badge');
		expect(status()?.textContent ?? '').toBe('');
		props.minutes = 5;
		flushSync();
		expect(badge().classList.contains('t-badge--warning')).toBe(true);
		expect(badge().querySelector('svg.t-ico')).not.toBeNull();
		expect(status()!.textContent).toBe('Quedan 5 minutos');
		props.minutes = 4;
		flushSync();
		expect(badge().textContent!.trim()).toBe('4 min');
		expect(status()!.textContent).toBe('Quedan 5 minutos');
		props.minutes = 3;
		flushSync();
		expect(status()!.textContent).toBe('Quedan 5 minutos');
	});

	it('announces again only after the time went back above the threshold', () => {
		const props = setup(4);
		expect(status()!.textContent).toBe('Quedan 4 minutos');
		props.minutes = 9;
		flushSync();
		expect(badge().classList.contains('t-badge--warning')).toBe(false);
		props.minutes = 5;
		flushSync();
		expect(status()!.textContent).toBe('Quedan 5 minutos');
	});

	it('shows a muted "Venció" with no icon, no timer role and no red when it expires', () => {
		const props = setup(1);
		props.minutes = 0;
		flushSync();
		expect(badge().className).toBe('t-badge t-badge--muted');
		expect(badge().getAttribute('role')).toBeNull();
		expect(badge().querySelector('svg')).toBeNull();
		expect(badge().textContent!.trim()).toBe('Venció');
		expect(document.querySelector('.t-badge--danger')).toBeNull();
	});
});

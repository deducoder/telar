// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Days from '../Days.svelte';

const days = [
	['Lu', 'Lunes'],
	['Ma', 'Martes'],
	['Mi', 'Miércoles'],
	['Ju', 'Jueves'],
	['Vi', 'Viernes'],
	['Sá', 'Sábado'],
	['Do', 'Domingo']
].map(([short, name]) => ({ short, name }));
const words = {
	none: 'Ningún día',
	all: 'Todos los días',
	range: (from: string, to: string) => `de ${from} a ${to}`,
	join: (parts: string[]) => (parts.length < 2 ? parts[0] : `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`)
};
let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(Days, { target: document.body, props: { label: 'Cuándo', days, words, value: [], ...props } as never });
	flushSync();
}
const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('.t-days > button')];
const pressed = () => buttons().map((b) => b.getAttribute('aria-pressed') === 'true');
const help = () => document.querySelector('.t-help')!.textContent;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Days', () => {
	it('draws seven days from Monday to Sunday with two letters and the full name as accessible name', () => {
		setup();
		expect(buttons().map((b) => b.textContent)).toEqual(['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']);
		expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual(days.map((d) => d.name));
		expect(buttons().every((b) => b.type === 'button')).toBe(true);
		const group = document.querySelector('.t-days')!;
		expect(group.getAttribute('role')).toBe('group');
		expect(document.getElementById(group.getAttribute('aria-labelledby')!)?.textContent).toBe('Cuándo');
	});

	it('toggles one day and announces it with aria-pressed, leaving the others as they are', () => {
		const onchange = vi.fn();
		setup({ value: [1], onchange });
		buttons()[3].click();
		flushSync();
		expect(pressed()).toEqual([false, true, false, true, false, false, false]);
		expect(onchange).toHaveBeenLastCalledWith([1, 3]);
		buttons()[1].click();
		flushSync();
		expect(pressed()).toEqual([false, false, false, true, false, false, false]);
	});

	it('keeps several days chosen at once', () => {
		setup();
		for (const i of [0, 2, 4]) buttons()[i].click();
		flushSync();
		expect(pressed()).toEqual([true, false, true, false, true, false, false]);
	});

	it('says in words what was chosen', () => {
		const cases: [number[], string][] = [
			[[], 'Ningún día.'],
			[[0, 1, 2, 3, 4, 5, 6], 'Todos los días.'],
			[[1, 3], 'Martes y jueves.'],
			[[0, 1, 2, 3, 4], 'De lunes a viernes.'],
			[[5, 6], 'Sábado y domingo.'],
			[[0, 1], 'Lunes y martes.'],
			[[0, 1, 2, 4], 'De lunes a miércoles y viernes.'],
			[[6, 0, 1], 'Lunes, martes y domingo.'],
			[[4, 2, 3], 'De miércoles a viernes.'],
			[[0, 2, 4, 6], 'Lunes, miércoles, viernes y domingo.']
		];
		for (const [value, text] of cases) {
			setup({ value });
			expect(help(), JSON.stringify(value)).toBe(text);
			unmount(mounted!);
			mounted = undefined;
			document.body.innerHTML = '';
		}
	});

	it('does not force a day: it can be left with none', () => {
		setup({ value: [2] });
		buttons()[2].click();
		flushSync();
		expect(pressed().some(Boolean)).toBe(false);
		expect(help()).toBe('Ningún día.');
	});
});

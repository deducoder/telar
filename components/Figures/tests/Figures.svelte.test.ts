// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Figures from '../Figures.svelte';

let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown>) {
	mounted = mount(Figures, { target: document.body, props: props as never });
	flushSync();
}
/** What each figure says, in order: its name, its value and, with one, its change. */
const shown = () => [...document.querySelectorAll('dl.t-figs > div')].map((one) => [...one.children].map((part) => `${part.localName} ${part.textContent}`));

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Figures', () => {
	it('shows each figure with its name and its value, also two that share a name', () => {
		setup({ items: [{ label: 'Registros', value: '86' }, { label: 'Total', value: '3' }, { label: 'Total', value: '5' }] });
		expect(shown()).toEqual([['dt Registros', 'dd 86'], ['dt Total', 'dd 3'], ['dt Total', 'dd 5']]);
	});

	it('says how a figure changed in the words of the product, under its value, and nothing where it did not', () => {
		setup({ items: [{ label: 'Registros', value: '86', change: '12 más que ayer' }, { label: 'Bajas', value: '3' }] });
		expect(shown()).toEqual([['dt Registros', 'dd 86', 'dd 12 más que ayer'], ['dt Bajas', 'dd 3']]);
		expect(document.querySelector('dt + dd + dd')!.className).toBe('t-figs-change');
	});

	it('shows a value as the product wrote it, with no format of its own', () => {
		const values = ['$96,320.50', '1,204', '1204', '007', '12 %', '4.50'];
		setup({ items: values.map((value) => ({ label: 'Total', value })) });
		expect([...document.querySelectorAll('dd')].map((one) => one.textContent)).toEqual(values);
	});

	it('is a group with the name the product gives it, and only its list without one', () => {
		setup({ label: 'Registros de hoy', items: [{ label: 'Altas', value: '86' }] });
		const group = document.querySelector('[role="group"]')!;
		expect(group.getAttribute('aria-label')).toBe('Registros de hoy');
		// The list keeps its own role, or its names and values would stop being read as such
		expect(group.querySelector(':scope > dl.t-figs')!.hasAttribute('role')).toBe(false);
		unmount(mounted!);
		setup({ items: [{ label: 'Altas', value: '86' }] });
		expect(document.querySelector('[role="group"]')).toBeNull();
		expect(document.querySelectorAll('dl.t-figs')).toHaveLength(1);
	});
});

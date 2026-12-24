// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Breadcrumbs from '../Breadcrumbs.svelte';

const NAMES = ['Inicio', 'Proyectos', '2026', 'Jalisco', 'Contratos', 'Mural del centro', 'Pagos'];
const route = (levels: number) => NAMES.slice(0, levels).map((label, i) => ({ label, href: `/${i}` }));

let mounted: Record<string, unknown> | undefined;

/** Shows a route and gives what changes it, as a product that opens another page does. */
function show(levels: number) {
	const props = $state({ items: route(levels), label: 'Dónde estás' });
	mounted = mount(Breadcrumbs, { target: document.body, props });
	flushSync();
	return (next: number) => {
		props.items = route(next);
		flushSync();
	};
}
const all = () => [...document.querySelectorAll('nav li')];
const names = () => all().map((one) => one.querySelector('a, [aria-current]')!.textContent);

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Breadcrumbs says where a page is in the product', () => {
	it.each([
		[1, ['Inicio']],
		[2, ['Inicio', 'Proyectos']],
		[4, ['Inicio', 'Proyectos', '2026', 'Jalisco']],
		[7, ['Jalisco', 'Contratos', 'Mural del centro', 'Pagos']]
	])('shows the last four levels, with the current page among them: %i levels', (levels, shown) => {
		show(levels);
		expect(names()).toEqual(shown);
		expect([...document.querySelectorAll('nav a')].map((one) => one.getAttribute('href'))).toEqual(route(levels).slice(-4, -1).map((one) => one.href));
	});

	it('draws the same route for the same items, whatever was shown before', () => {
		show(6);
		const direct = names();
		unmount(mounted!);
		const go = show(2);
		go(7);
		go(6);
		expect(names()).toEqual(direct);
	});

	it('has no button, menu or ellipsis of its own', () => {
		show(7);
		expect(document.querySelectorAll('button, [role="menu"], [aria-haspopup]').length).toBe(0);
		expect(document.body.textContent).not.toMatch(/…|\.\.\./);
	});

	it('brings back the level that had left when going up', () => {
		const go = show(4);
		go(5);
		expect(names()).toEqual(['Proyectos', '2026', 'Jalisco', 'Contratos']);
		go(4);
		expect(names()).toEqual(['Inicio', 'Proyectos', '2026', 'Jalisco']);
	});

	it('says the current page with aria-current and no link', () => {
		show(5);
		const current = [...document.querySelectorAll('[aria-current]')];
		expect(current.map((one) => [one.textContent, one.getAttribute('aria-current')])).toEqual([['Contratos', 'page']]);
		expect(current[0].closest('a')).toBeNull();
		expect(current[0].querySelector('a')).toBeNull();
		expect(all().at(-1)!.contains(current[0])).toBe(true);
	});

	it('separates the levels with a slash a screen reader does not hear', () => {
		show(4);
		expect(all().map((one) => [...one.querySelectorAll('.t-crumbs-sep')].map((sep) => [sep.textContent, sep.getAttribute('aria-hidden')]))).toEqual([[['/', 'true']], [['/', 'true']], [['/', 'true']], []]);
	});

	it('is a navigation with the name the product gives it, and nothing without levels', () => {
		const go = show(3);
		expect(document.querySelector('nav')!.getAttribute('aria-label')).toBe('Dónde estás');
		go(0);
		expect(document.querySelector('nav')).toBeNull();
	});

	it('takes two levels with the same name', () => {
		const props = { items: [{ label: 'Pagos', href: '/a' }, { label: 'Pagos', href: '/b' }], label: 'Dónde estás' };
		mounted = mount(Breadcrumbs, { target: document.body, props });
		expect(names()).toEqual(['Pagos', 'Pagos']);
	});
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import OnThisPage from '../OnThisPage.svelte';
import { forgetDeprecations } from '../../shared/deprecated';
import Layer from '../../Layer/Layer.svelte';

const sections = [
	{ id: 'uno', title: 'Uno' },
	{ id: 'uno-a', title: 'Uno A', sub: true },
	{ id: 'dos', title: 'Dos' }
];

let mounted: Record<string, unknown> | undefined;
const scrollIntoView = vi.fn();

function media(calm: boolean) {
	window.matchMedia = ((query: string) => ({
		matches: calm && query.includes('prefers-reduced-motion'),
		media: query,
		addEventListener() {},
		removeEventListener() {}
	})) as unknown as typeof window.matchMedia;
}

function show(props: Record<string, unknown> = {}) {
	mounted = mount(OnThisPage, { target: document.body, props: { sections, label: 'En esta página', closeLabel: 'Cerrar', ...props } });
	flushSync();
}

const links = () => Array.from(document.querySelectorAll<HTMLAnchorElement>('nav a'));

beforeEach(() => {
	media(false);
	scrollIntoView.mockClear();
	Element.prototype.scrollIntoView = scrollIntoView;
	for (const [index, section] of sections.entries()) {
		const heading = document.createElement('h2');
		heading.id = section.id;
		heading.textContent = section.title;
		// jsdom has no layout: the page is read from the top, each heading 300 under the one before
		heading.getBoundingClientRect = () => ({ top: 100 + index * 300 }) as DOMRect;
		document.body.append(heading);
	}
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	history.replaceState(null, '', '/');
});

describe('OnThisPage where the browser has no matchMedia, as in jsdom', () => {
	it('is drawn as a rail, which opens nothing', () => {
		window.matchMedia = undefined as unknown as typeof window.matchMedia;
		show();
		expect(links()).toHaveLength(3);
	});
});

describe('OnThisPage as a rail', () => {
	it('draws a nav named by the label with its heading, a link to each heading and the sub-sections apart', () => {
		show();
		const nav = document.querySelector('nav.t-toc')!;
		expect(nav.getAttribute('aria-label')).toBe('En esta página');
		expect(nav.querySelector('.t-toc-h')?.textContent).toBe('En esta página');
		expect(links().map((link) => [link.textContent, link.getAttribute('href'), link.classList.contains('t-toc-sub')])).toEqual([
			['Uno', '#uno', false],
			['Uno A', '#uno-a', true],
			['Dos', '#dos', false]
		]);
	});

	it('marks the first section until the page says another, and only one', () => {
		show();
		expect(links().map((link) => link.getAttribute('aria-current'))).toEqual(['true', null, null]);
	});

	it('marks the last heading that has reached the top when the page scrolls', () => {
		show();
		const tops = [-500, -200, 400];
		sections.forEach((section, index) => (document.getElementById(section.id)!.getBoundingClientRect = () => ({ top: tops[index] }) as DOMRect));
		window.dispatchEvent(new Event('scroll'));
		flushSync();
		expect(links().map((link) => link.getAttribute('aria-current'))).toEqual([null, 'true', null]);
	});

	it('takes the page to the heading with a smooth scroll, marks it and keeps it in the address', () => {
		show();
		links()[2].click();
		flushSync();
		expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' });
		expect(links().map((link) => link.getAttribute('aria-current'))).toEqual([null, null, 'true']);
		expect(location.hash).toBe('#dos');
	});

	it('leaves the address alone when the product asks so, and still takes the page to the section and marks it', () => {
		show({ address: false });
		links()[2].click();
		flushSync();
		expect(scrollIntoView).toHaveBeenCalled();
		expect(links().map((link) => link.getAttribute('aria-current'))).toEqual([null, null, 'true']);
		expect(location.hash).toBe('');
	});

	it('does not go to the section the address names when the address is not of these sections', () => {
		history.replaceState(null, '', '#dos');
		show({ address: false });
		expect(scrollIntoView).not.toHaveBeenCalled();
		expect(links().map((link) => link.getAttribute('aria-current'))).toEqual(['true', null, null]);
	});

	it('does not animate the jump with reduced motion', () => {
		media(true);
		show();
		links()[1].click();
		expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
	});

	it('cancels the native jump of the link, which would not know the sticky bar', () => {
		show();
		const event = new MouseEvent('click', { bubbles: true, cancelable: true });
		links()[0].dispatchEvent(event);
		expect(event.defaultPrevented).toBe(true);
	});
});

describe('OnThisPage as a row', () => {
	it('draws a row that names the section and keeps the list closed until it is tapped', async () => {
		show({ compact: true });
		expect(document.querySelector('nav')).toBeNull();
		const row = document.querySelector<HTMLButtonElement>('button.t-tocrow')!;
		expect(row.getAttribute('aria-haspopup')).toBe('dialog');
		expect(row.querySelector('span')?.textContent).toBe('En esta páginaUno');
		row.click();
		await tick();
		flushSync();
		expect(document.querySelector('.t-sheet nav.t-toc--sheet')).not.toBeNull();
		expect(document.querySelector('.t-sheet-head h4')?.textContent).toBe('En esta página');
		expect(links().map((link) => link.getAttribute('aria-current'))).toEqual(['true', null, null]);
	});

	it('draws no heading of its own in the sheet, whose head already says it', async () => {
		show({ compact: true });
		document.querySelector<HTMLButtonElement>('button.t-tocrow')!.click();
		await tick();
		flushSync();
		expect(document.querySelector('.t-sheet .t-toc-h')).toBeNull();
	});
});

const position = (n: number, total: number) => `${n} de ${total}`;
const asBar = { progress: true, position };
const bar = () => document.querySelector('.t-tocbar');
const named = () => [bar()?.querySelector('b')?.textContent, bar()?.querySelector('small')?.textContent];
const segments = () => Array.from(document.querySelectorAll('.t-tocbar-segs i'), (one) => one.classList.contains('is-on'));

describe('OnThisPage as a row, when the variant changes', () => {
	it('does not open its sheet by itself after the variant changes or the page is left with one section', async () => {
		const props = $state({ sections, label: 'En esta página', closeLabel: 'Cerrar', compact: true, progress: false, position });
		mounted = mount(OnThisPage, { target: document.body, props });
		flushSync();
		document.querySelector<HTMLButtonElement>('button.t-tocrow')!.click();
		flushSync();
		props.progress = true;
		flushSync();
		props.progress = false;
		flushSync();
		await tick();
		expect(document.querySelector('.t-sheet')).toBeNull();
		document.querySelector<HTMLButtonElement>('button.t-tocrow')!.click();
		flushSync();
		props.sections = sections.slice(0, 1);
		flushSync();
		props.sections = sections;
		flushSync();
		await tick();
		expect(document.querySelector('.t-sheet')).toBeNull();
	});
});

describe('OnThisPage as a bar with progress', () => {
	it('shows the section, its position among all of them, sub-sections counted, and a segment for each one up to it', () => {
		show(asBar);
		expect(named()).toEqual(['Uno', '1 de 3']);
		expect(segments()).toEqual([true, false, false]);
		expect(document.querySelector('.t-tocbar-segs')?.getAttribute('aria-hidden')).toBe('true');
		const tops = [-500, -200, 400];
		sections.forEach((section, index) => (document.getElementById(section.id)!.getBoundingClientRect = () => ({ top: tops[index] }) as DOMRect));
		window.dispatchEvent(new Event('scroll'));
		flushSync();
		expect(named()).toEqual(['Uno A', '2 de 3']);
		expect(segments()).toEqual([true, true, false]);
	});

	it('keeps the last section marked at the end of the page while a layer is open, which fixes the page where it was', () => {
		const tall = window.innerHeight;
		Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
		Object.defineProperty(window, 'scrollY', { value: 100, configurable: true });
		Object.defineProperty(document.documentElement, 'scrollHeight', { value: 900, configurable: true });
		const tops = [-100, 200, 400];
		sections.forEach((section, index) => (document.getElementById(section.id)!.getBoundingClientRect = () => ({ top: tops[index] }) as DOMRect));
		const layer = mount(Layer, { target: document.body, props: { open: true, label: 'Layer', children: createRawSnippet(() => ({ render: () => '<p>In</p>' })) } });
		try {
			show(asBar);
			flushSync();
			// The body fixed where the page was says the window is at its top; the headings stay where they were on screen
			Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
			window.dispatchEvent(new Event('scroll'));
			flushSync();
			expect(named()).toEqual(['Dos', '3 de 3']);
		} finally {
			unmount(layer);
			Object.defineProperty(window, 'innerHeight', { value: tall, configurable: true });
			delete (window as unknown as Record<string, unknown>).scrollY;
			delete (document.documentElement as unknown as Record<string, unknown>).scrollHeight;
		}
	});

	it('is a line that only says where the page is: no button, sheet or arrows, and a tap opens nothing', async () => {
		show(asBar);
		expect(bar()?.querySelector('button, a, [aria-haspopup], [aria-expanded], .t-ico')).toBeNull();
		expect(bar()?.querySelector('.t-tocbar-name')?.tagName).toBe('DIV');
		bar()!.querySelector<HTMLElement>('.t-tocbar-name')!.click();
		await tick();
		flushSync();
		expect(document.querySelector('.t-sheet')).toBeNull();
		expect(named()).toEqual(['Uno', '1 de 3']);
	});

	it('shows only the name of a page with one section: no position, arrows, progress or list to open', () => {
		show({ ...asBar, sections: sections.slice(0, 1) });
		expect(bar()?.textContent?.trim()).toBe('Uno');
		expect(bar()?.querySelector('button, small, .t-ico, .t-tocbar-segs, a')).toBeNull();
	});

	it('draws nothing for a page with no sections', () => {
		show({ ...asBar, sections: [] });
		expect(document.body.querySelector('.t-tocbar, nav')).toBeNull();
	});

	it('is a nav named by the label, with no rail, row or sheet, also when the row is asked for too', () => {
		show({ ...asBar, compact: true });
		expect(bar()?.getAttribute('aria-label')).toBe('En esta página');
		expect(bar()?.tagName).toBe('NAV');
		expect(document.querySelector('.t-toc, .t-tocrow, .t-sheet')).toBeNull();
	});

	it('is drawn only when it is asked for', () => {
		show();
		expect(bar()).toBeNull();
		unmount(mounted!);
		show({ compact: true });
		expect(bar()).toBeNull();
	});
});

describe('OnThisPage and what it takes for the page or for a box of its own', () => {
	/** A box around some headings, `tall` on the screen with `whole` of content. */
	function around(ids: string[], tall: number, whole: number) {
		const box = document.createElement('div');
		box.style.overflowY = 'auto';
		Object.defineProperty(box, 'clientHeight', { value: tall });
		Object.defineProperty(box, 'scrollHeight', { value: whole });
		box.scrollTo = vi.fn();
		document.body.append(box);
		for (const id of ids) box.append(document.getElementById(id)!);
		return box;
	}

	it('goes on with the page when a wrapper taller than the window only looks like it scrolls', () => {
		const box = around(sections.map((one) => one.id), 4000, 4006);
		show();
		links()[2].click();
		expect(scrollIntoView).toHaveBeenCalled();
		expect(box.scrollTo).not.toHaveBeenCalled();
	});

	it('goes on with the page when the box that scrolls holds only some of the sections', () => {
		const box = around(['uno'], 100, 300);
		show();
		links()[0].click();
		expect(scrollIntoView).toHaveBeenCalled();
		expect(box.scrollTo).not.toHaveBeenCalled();
	});

	it('moves only the box when it is a box of the screen that holds every section', () => {
		const box = around(sections.map((one) => one.id), 300, 900);
		show();
		links()[2].click();
		expect(box.scrollTo).toHaveBeenCalled();
		expect(scrollIntoView).not.toHaveBeenCalled();
	});
});

describe('OnThisPage as pills', () => {
	it('draws a pill that is a link for each section, none for a section inside another, and marks the one on screen once it runs', () => {
		show({ pills: true });
		const row = document.querySelector('nav.t-pills--scroll.t-pills--follow')!;
		expect(row.getAttribute('aria-label')).toBe('En esta página');
		const pills = Array.from(row.querySelectorAll<HTMLAnchorElement>('a.t-pill'));
		expect(pills.map((one) => [one.textContent, one.getAttribute('href')])).toEqual([
			['Uno', '#uno'],
			['Dos', '#dos']
		]);
		expect(pills.map((one) => one.classList.contains('is-on'))).toEqual([true, false]);
		expect(pills.map((one) => one.getAttribute('aria-current'))).toEqual(['true', null]);
	});

	it('marks the pill of the section a section inside it belongs to', () => {
		show({ pills: true, current: 'uno-a' });
		const on = Array.from(document.querySelectorAll('nav.t-pills--follow a.is-on')).map((one) => one.textContent);
		expect(on).toEqual(['Uno']);
	});

	it('draws no row while there are no sections, so no empty band sits at the top', () => {
		show({ pills: true, sections: [] });
		expect(document.querySelector('nav.t-pills--follow')).toBeNull();
	});

	it('marks the first pill while a section inside another, with none before it, is on screen', () => {
		show({ pills: true, sections: [{ id: 'cero', title: 'Cero', sub: true }, { id: 'uno', title: 'Uno' }], current: 'cero' });
		expect(Array.from(document.querySelectorAll('nav.t-pills--follow a.is-on')).map((one) => one.textContent)).toEqual(['Uno']);
	});
});

describe('OnThisPage and the route of its page', () => {
	const levels = [{ label: 'Inicio', href: '/' }, { label: 'Foundations', href: '/foundations' }, { label: 'Radius', href: '/radius' }];
	const asBar = { progress: true, position: (n: number, total: number) => `${n} de ${total}`, title: 'titulo' };

	/** The title of the page, which jsdom draws with no height at the top: it is already gone. */
	function withTitle(props: Record<string, unknown>) {
		const heading = document.createElement('h1');
		heading.id = 'titulo';
		document.body.append(heading);
		show({ ...asBar, ...props });
		flushSync();
	}
	const warned = (run: () => void) => {
		forgetDeprecations();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		run();
		const calls = warn.mock.calls.map(([text]) => text);
		warn.mockRestore();
		return calls;
	};

	it('draws its route with Breadcrumbs, its levels as links, and the same names as text for a phone', () => {
		expect(warned(() => withTitle({ breadcrumbs: levels, breadcrumbsLabel: 'Dónde estás' }))).toEqual([]);
		const route = document.querySelector('.t-tocbar nav.t-crumbs')!;
		expect(route.getAttribute('aria-label')).toBe('Dónde estás');
		expect([...route.querySelectorAll('a')].map((one) => [one.textContent, one.getAttribute('href')])).toEqual([['Inicio', '/'], ['Foundations', '/foundations']]);
		expect(route.querySelector('[aria-current="page"]')!.textContent).toBe('Radius');
		expect(document.querySelector('.t-tocbar small')!.textContent).toBe('Inicio / Foundations / Radius · 1 de 3');
	});

	it('says the last four levels as text too', () => {
		withTitle({ breadcrumbs: [...levels, { label: 'Esquinas', href: '/e' }, { label: 'Tarjeta', href: '/t' }], breadcrumbsLabel: 'Dónde estás' });
		expect(document.querySelector('.t-tocbar small')!.textContent).toBe('Foundations / Radius / Esquinas / Tarjeta · 1 de 3');
	});

	it('keeps where as text and warns once that breadcrumbs replaces it', () => {
		expect(warned(() => {
			withTitle({ where: 'Foundations / Radius' });
			unmount(mounted!);
			show({ ...asBar, where: 'Foundations / Radius' });
		})).toEqual(['OnThisPage: `where` is deprecated, use `breadcrumbs`; it is removed in v0.16.0.']);
		expect(document.querySelector('.t-tocbar small')!.textContent).toBe('Foundations / Radius · 1 de 3');
		expect(document.querySelector('.t-crumbs')).toBeNull();
	});

	it('takes breadcrumbs over where when both arrive', () => {
		warned(() => withTitle({ where: 'Old', breadcrumbs: levels, breadcrumbsLabel: 'Dónde estás' }));
		expect(document.querySelector('.t-tocbar')!.textContent).not.toContain('Old');
		expect(document.querySelectorAll('.t-crumbs')).toHaveLength(1);
	});

	it('says where when breadcrumbs has no levels', () => {
		warned(() => withTitle({ where: 'Foundations / Radius', breadcrumbs: [], breadcrumbsLabel: 'Dónde estás' }));
		expect(document.querySelector('.t-tocbar small')!.textContent).toBe('Foundations / Radius · 1 de 3');
		expect(document.querySelector('.t-crumbs')).toBeNull();
	});

	it('warns in development, once, when the levels have no name for a screen reader', () => {
		const props = $state({ sections, label: 'En esta página', closeLabel: 'Cerrar', ...asBar, breadcrumbs: levels });
		expect(warned(() => {
			mounted = mount(OnThisPage, { target: document.body, props });
			flushSync();
			props.breadcrumbs = levels.slice(0, 2);
			flushSync();
			props.breadcrumbs = levels;
			flushSync();
			unmount(mounted!);
			show({ ...asBar, breadcrumbs: levels });
		})).toEqual(['OnThisPage: `breadcrumbs` needs `breadcrumbsLabel`, the name of the route for a screen reader.']);
	});
});

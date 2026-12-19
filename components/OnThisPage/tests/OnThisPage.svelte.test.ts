// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import OnThisPage from '../OnThisPage.svelte';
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
const asBar = { progress: true, position, previousLabel: 'Sección anterior', nextLabel: 'Sección siguiente' };
const bar = () => document.querySelector('.t-tocbar');
const named = () => [bar()?.querySelector('b')?.textContent, bar()?.querySelector('small')?.textContent];
const segments = () => Array.from(document.querySelectorAll('.t-tocbar-segs i'), (one) => one.classList.contains('is-on'));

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

	const arrows = () => Array.from(document.querySelectorAll<HTMLButtonElement>('.t-tocbar-line > button.t-iconbtn'));

	it('takes the page to the next and to the previous section with its arrows, named by the product, and disables the one that leads nowhere', () => {
		show(asBar);
		expect(arrows().map((one) => [one.getAttribute('aria-label'), one.disabled])).toEqual([['Sección anterior', true], ['Sección siguiente', false]]);
		arrows()[1].click();
		flushSync();
		expect(named()).toEqual(['Uno A', '2 de 3']);
		expect(location.hash).toBe('#uno-a');
		expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'start', behavior: 'smooth' });
		expect(scrollIntoView.mock.contexts.at(-1)).toBe(document.getElementById('uno-a'));
		expect(arrows().map((one) => one.disabled)).toEqual([false, false]);
		arrows()[1].click();
		flushSync();
		expect(named()).toEqual(['Dos', '3 de 3']);
		expect(arrows().map((one) => one.disabled)).toEqual([false, true]);
		arrows()[0].click();
		flushSync();
		expect(named()).toEqual(['Uno A', '2 de 3']);
	});

	it('keeps the chosen section while the page is on its way, and follows the page again as soon as the person takes it over', () => {
		show(asBar);
		arrows()[1].click();
		flushSync();
		// On the way: the heading chosen has not reached its place yet
		window.dispatchEvent(new Event('scroll'));
		flushSync();
		expect(named()).toEqual(['Uno A', '2 de 3']);
		// A touch of the bar is not the page being taken over
		document.querySelector('.t-tocbar-name')!.dispatchEvent(new Event('touchstart', { bubbles: true }));
		window.dispatchEvent(new Event('scroll'));
		flushSync();
		expect(named()).toEqual(['Uno A', '2 de 3']);
		for (const type of ['touchstart', 'wheel', 'keydown', 'pointerdown']) {
			document.body.dispatchEvent(new Event(type, { bubbles: true }));
			window.dispatchEvent(new Event('scroll'));
			flushSync();
			expect(named(), type).toEqual(['Uno', '1 de 3']);
			arrows()[1].click();
			flushSync();
		}
	});

	it('keeps the section an arrow chose at the end of the page when it is too short to reach its place, so the arrows still move', () => {
		// The whole page fits but 100: the end comes before the last two headings reach the top
		const tall = window.innerHeight;
		Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
		Object.defineProperty(window, 'scrollY', { value: 100, configurable: true });
		Object.defineProperty(document.documentElement, 'scrollHeight', { value: 900, configurable: true });
		const tops = [-100, 200, 400];
		sections.forEach((section, index) => (document.getElementById(section.id)!.getBoundingClientRect = () => ({ top: tops[index] }) as DOMRect));
		try {
			show(asBar);
			expect(named()).toEqual(['Dos', '3 de 3']);
			arrows()[0].click();
			flushSync();
			window.dispatchEvent(new Event('scroll'));
			flushSync();
			expect(named()).toEqual(['Uno A', '2 de 3']);
			arrows()[0].click();
			flushSync();
			expect(named()).toEqual(['Uno', '1 de 3']);
		} finally {
			Object.defineProperty(window, 'innerHeight', { value: tall, configurable: true });
			delete (window as unknown as Record<string, unknown>).scrollY;
			delete (document.documentElement as unknown as Record<string, unknown>).scrollHeight;
		}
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

	const nameButton = () => document.querySelector<HTMLButtonElement>('button.t-tocbar-name')!;
	const list = () => document.querySelector<HTMLElement>('.t-tocbar-list');
	async function openList() {
		nameButton().click();
		await tick();
		flushSync();
	}

	it('opens the sections beside the bar, with no sheet, the sub-sections apart and the current one marked, when the name is tapped', async () => {
		show(asBar);
		expect(list()).toBeNull();
		expect(nameButton().getAttribute('aria-expanded')).toBe('false');
		await openList();
		expect(nameButton().getAttribute('aria-expanded')).toBe('true');
		expect(nameButton().getAttribute('aria-controls')).toBe(list()!.id);
		expect(document.querySelector('.t-tocbar > .t-tocbar-list')).not.toBeNull();
		expect(document.querySelector('.t-sheet, .t-veil')).toBeNull();
		expect(links().map((link) => [link.textContent, link.getAttribute('href'), link.classList.contains('t-toc-sub'), link.getAttribute('aria-current')])).toEqual([
			['Uno', '#uno', false, 'true'],
			['Uno A', '#uno-a', true, null],
			['Dos', '#dos', false, null]
		]);
	});

	it('closes the list and takes the page to the section that is chosen, with the focus back on the name', async () => {
		show(asBar);
		await openList();
		links()[2].focus();
		links()[2].click();
		flushSync();
		expect(list()).toBeNull();
		expect(named()).toEqual(['Dos', '3 de 3']);
		expect(scrollIntoView.mock.contexts.at(-1)).toBe(document.getElementById('dos'));
		expect(location.hash).toBe('#dos');
		expect(document.activeElement).toBe(nameButton());
	});

	it('closes the list with another tap on the name, a touch outside the bar or Escape, which no layer under it hears, and not with a touch inside', async () => {
		show(asBar);
		await openList();
		nameButton().click();
		flushSync();
		expect(list()).toBeNull();
		await openList();
		list()!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
		flushSync();
		expect(list()).not.toBeNull();
		document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
		flushSync();
		expect(list()).toBeNull();
		await openList();
		const heard = vi.fn();
		window.addEventListener('keydown', heard);
		links()[1].focus();
		const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
		links()[1].dispatchEvent(escape);
		flushSync();
		window.removeEventListener('keydown', heard);
		expect(list()).toBeNull();
		expect([escape.defaultPrevented, heard.mock.calls.length]).toEqual([true, 0]);
		expect(document.activeElement).toBe(nameButton());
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

describe('OnThisPage as a bar beside a rail', () => {
	const arrows = () => Array.from(document.querySelectorAll<HTMLButtonElement>('.t-tocbar-line > button.t-iconbtn'));

	it('leaves the name still, with no arrow that unfolds anything, and keeps the arrows to the section before and after', () => {
		show({ ...asBar, rail: true });
		expect(bar()?.querySelector('.t-tocbar-name')?.tagName).toBe('DIV');
		expect(bar()?.querySelector('.t-tocbar-name .t-ico, [aria-expanded], [aria-haspopup]')).toBeNull();
		expect(arrows().map((one) => [one.getAttribute('aria-label'), one.disabled])).toEqual([['Sección anterior', true], ['Sección siguiente', false]]);
		arrows()[1].click();
		flushSync();
		expect(named()).toEqual(['Uno A', '2 de 3']);
		expect(scrollIntoView.mock.contexts.at(-1)).toBe(document.getElementById('uno-a'));
	});

	it('gives the focus to the other arrow when the one that has it is left with nowhere to go', async () => {
		show({ ...asBar, rail: true });
		arrows()[1].focus();
		arrows()[1].click();
		flushSync();
		await tick();
		arrows()[1].click();
		flushSync();
		await tick();
		expect(document.activeElement).toBe(arrows()[0]);
	});
});

describe('OnThisPage as a bar, with the keyboard on an arrow', () => {
	const asBar = { progress: true, position: (n: number, total: number) => `${n} de ${total}`, previousLabel: 'Sección anterior', nextLabel: 'Sección siguiente' };
	const name = () => document.querySelector<HTMLButtonElement>('button.t-tocbar-name')!;
	const arrow = (index: number) => document.querySelectorAll<HTMLButtonElement>('.t-tocbar-line > button.t-iconbtn')[index];

	it('keeps the focus in the bar when the arrow that has it is left with nowhere to go', async () => {
		show(asBar);
		arrow(1).focus();
		arrow(1).click();
		flushSync();
		await tick();
		expect(document.activeElement).toBe(arrow(1));
		arrow(1).click();
		flushSync();
		await tick();
		expect(document.activeElement).toBe(name());
	});
});

describe('OnThisPage as a bar, what keeps its list open', () => {
	const asBar = { progress: true, position: (n: number, total: number) => `${n} de ${total}`, previousLabel: 'Sección anterior', nextLabel: 'Sección siguiente' };
	const name = () => document.querySelector<HTMLButtonElement>('button.t-tocbar-name')!;
	const arrow = (index: number) => document.querySelectorAll<HTMLButtonElement>('.t-tocbar-line > button.t-iconbtn')[index];
	const list = () => document.querySelector('.t-tocbar-list');

	it('takes the focus to the name when it is tapped, which Safari does not do, so Escape reaches the list', () => {
		show(asBar);
		name().click();
		flushSync();
		expect(document.activeElement).toBe(name());
	});

	it('closes the list when the focus leaves the bar, and not while it goes through it', () => {
		show(asBar);
		const outside = document.body.appendChild(document.createElement('button'));
		name().click();
		flushSync();
		links()[0].focus();
		flushSync();
		expect(list()).not.toBeNull();
		outside.focus();
		flushSync();
		expect(list()).toBeNull();
	});

	it('does not open anything by itself after the variant changes or the page is left with one section', async () => {
		const props = $state({ sections, label: 'En esta página', closeLabel: 'Cerrar', compact: false, ...asBar });
		mounted = mount(OnThisPage, { target: document.body, props });
		flushSync();
		name().click();
		flushSync();
		props.progress = false;
		props.compact = true;
		flushSync();
		await tick();
		expect(document.querySelector('.t-sheet')).toBeNull();
		props.compact = false;
		props.progress = true;
		flushSync();
		name().click();
		flushSync();
		props.sections = sections.slice(0, 1);
		flushSync();
		props.sections = sections;
		flushSync();
		expect(list()).toBeNull();
	});
});

describe('OnThisPage and what it takes for the page or for a box of its own', () => {
	const asBar = { progress: true, position: (n: number, total: number) => `${n} de ${total}`, previousLabel: 'Sección anterior', nextLabel: 'Sección siguiente' };
	const name = () => document.querySelector<HTMLButtonElement>('button.t-tocbar-name')!;
	const arrow = (index: number) => document.querySelectorAll<HTMLButtonElement>('.t-tocbar-line > button.t-iconbtn')[index];
	const says = () => document.querySelector('.t-tocbar b')?.textContent;
	const place = (...tops: number[]) => sections.forEach((section, index) => (document.getElementById(section.id)!.getBoundingClientRect = () => ({ top: tops[index] }) as DOMRect));
	const scrolled = () => {
		window.dispatchEvent(new Event('scroll'));
		flushSync();
	};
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

	it('lets the chosen section go when the page moves away from it, as a drag of the scrollbar does, which sends no event of its own', () => {
		show(asBar);
		arrow(1).click();
		flushSync();
		place(-200, 100, 400);
		scrolled();
		expect(says()).toBe('Uno A');
		place(0, 300, 600);
		scrolled();
		expect(says()).toBe('Uno');
	});

	it('lets it go with a drag that starts on the bar, which moves the page too', () => {
		show(asBar);
		arrow(1).click();
		flushSync();
		name().dispatchEvent(new Event('touchmove', { bubbles: true }));
		scrolled();
		expect(says()).toBe('Uno');
	});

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

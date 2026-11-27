// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import OnThisPage from './OnThisPage.svelte';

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
const bar = () => document.querySelector('.t-tocbar');
const named = () => [bar()?.querySelector('b')?.textContent, bar()?.querySelector('small')?.textContent];
const segments = () => Array.from(document.querySelectorAll('.t-tocbar-segs i'), (one) => one.classList.contains('is-on'));

describe('OnThisPage as a bar with progress', () => {
	it('shows the section, its position among all of them, sub-sections counted, and a segment for each one up to it', () => {
		show({ progress: true, position });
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

	it('is a nav named by the label, with no rail, row or sheet, also when the row is asked for too', () => {
		show({ progress: true, compact: true, position });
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

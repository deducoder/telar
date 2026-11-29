// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import TabBar from '../TabBar.svelte';

let cmp: ReturnType<typeof mount> | undefined;
let wide = false;

beforeEach(() => {
	wide = false;
	window.matchMedia = ((q: string) => ({
		matches: wide && q.includes('600'),
		media: q,
		addEventListener() {},
		removeEventListener() {}
	})) as never;
	window.scrollTo = vi.fn() as never;
});
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

const tabs = [
	{ href: '#a', label: 'Explore', icon: 'M0 0' },
	{ href: '#b', label: 'Collection', icon: 'M0 0' },
	{ href: '#c', label: 'Agenda', icon: 'M0 0', count: 3, countLabel: '3 pending' },
	{ href: '#d', label: 'Account', icon: 'M0 0' }
];

function render(props: Record<string, unknown> = {}) {
	const state = $state({ current: 0, ...props });
	cmp = mount(TabBar, {
		target: document.body,
		props: {
			label: 'Main',
			tabs,
			...props,
			get current() {
				return state.current as number;
			}
		} as never
	});
	return state;
}

const bar = () => document.querySelector<HTMLElement>('.t-tabbar')!;
const links = () => [...document.querySelectorAll<HTMLAnchorElement>('.t-tabbar a')];

describe('TabBar', () => {
	it('is a labelled nav of links with icon and label', () => {
		render();
		const nav = document.querySelector('nav')!;
		expect(nav.getAttribute('aria-label')).toBe('Main');
		expect(nav.contains(bar())).toBe(true);
		expect(links().map((a) => a.querySelector('span')!.textContent)).toEqual(['Explore', 'Collection', 'Agenda', 'Account']);
		expect(links()[0].getAttribute('href')).toBe('#a');
		expect(links()[0].querySelector('svg.t-ico')).toBeTruthy();
	});

	it('marks the current tab with aria-current and the indicator follows it', () => {
		const s = render({ current: 1 });
		expect(links().map((a) => a.getAttribute('aria-current'))).toEqual([null, 'page', null, null]);
		expect(bar().style.getPropertyValue('--tabs')).toBe('4');
		expect(bar().style.getPropertyValue('--shown')).toBe('1');
		expect(bar().querySelector('.t-tabbar-ind')).toBeTruthy();
		s.current = 3;
		flushSync();
		expect(bar().style.getPropertyValue('--shown')).toBe('3');
		expect(links()[3].getAttribute('aria-current')).toBe('page');
	});

	it('says which way the indicator travels, to the right or to the left, as the current tab changes', () => {
		const s = render({ current: 1 });
		s.current = 3;
		flushSync();
		expect(bar().getAttribute('data-dir')).toBe('r');
		s.current = 0;
		flushSync();
		expect(bar().getAttribute('data-dir')).toBe('l');
		expect(bar().style.getPropertyValue('--shown')).toBe('0');
	});

	it('tapping another tab tells the product', () => {
		const onselect = vi.fn();
		render({ onselect });
		links()[2].click();
		expect(onselect).toHaveBeenCalledWith(2);
	});

	it('tapping the current tab goes back to the top of the content', () => {
		const onreselect = vi.fn();
		const onselect = vi.fn();
		render({ onreselect, onselect });
		const e = new MouseEvent('click', { bubbles: true, cancelable: true });
		links()[0].dispatchEvent(e);
		expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
		expect(e.defaultPrevented).toBe(true);
		expect(onreselect).toHaveBeenCalledWith(0);
		expect(onselect).not.toHaveBeenCalled();
	});

	it('renders every tab as a link with its href and only the current one as the page', () => {
		render();
		expect(links().map((link) => link.tagName)).toEqual(['A', 'A', 'A', 'A']);
		expect(links().map((link) => link.getAttribute('href'))).toEqual(['#a', '#b', '#c', '#d']);
		expect(links().map((link) => link.getAttribute('aria-current'))).toEqual(['page', null, null, null]);
	});

	it('tapping the current tab from a page below it navigates to the tab instead of scrolling', () => {
		const here = location.href;
		history.pushState({}, '', '/explore/appearance');
		try {
			const onreselect = vi.fn();
			render({ onreselect, tabs: tabs.map((tab, i) => (i === 0 ? { ...tab, href: '/explore' } : tab)) });
			const e = new MouseEvent('click', { bubbles: true, cancelable: true });
			links()[0].dispatchEvent(e);
			expect(e.defaultPrevented).toBe(false);
			expect(window.scrollTo).not.toHaveBeenCalled();
			expect(onreselect).not.toHaveBeenCalled();
		} finally {
			history.pushState({}, '', here);
		}
	});

	it('tapping the current tab on its own page scrolls up even when the address has a query or a hash', () => {
		const here = location.href;
		history.pushState({}, '', '/explore?filter=1#top');
		try {
			render({ tabs: tabs.map((tab, i) => (i === 0 ? { ...tab, href: '/explore' } : tab)) });
			const e = new MouseEvent('click', { bubbles: true, cancelable: true });
			links()[0].dispatchEvent(e);
			expect(e.defaultPrevented).toBe(true);
			expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
		} finally {
			history.pushState({}, '', here);
		}
	});

	it('scrolls the container the product gives instead of the window', () => {
		const scroller = document.createElement('div');
		scroller.scrollTo = vi.fn() as never;
		render({ scroller });
		links()[0].click();
		expect(scroller.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
		expect(window.scrollTo).not.toHaveBeenCalled();
	});

	it('shows the count in accent with the full label, capped at 9+', () => {
		render({
			tabs: [
				...tabs.slice(0, 2),
				{ ...tabs[2], count: 12, countLabel: '12 pending' },
				tabs[3]
			]
		});
		const b = document.querySelector<HTMLElement>('.t-tabbar-badge')!;
		expect(b.textContent).toBe('9+');
		expect(b.getAttribute('aria-label')).toBe('12 pending');
	});

	it('shows a small count as it is and hides a zero', () => {
		render();
		expect(document.querySelector('.t-tabbar-badge')!.textContent).toBe('3');
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ tabs: [{ ...tabs[2], count: 0 }, tabs[0]] });
		expect(document.querySelector('.t-tabbar-badge')).toBeNull();
	});

	it('floats centered with a maximum of 480 on a tablet', () => {
		render();
		expect(bar().classList.contains('t-tabbar--wide')).toBe(false);
		unmount(cmp!);
		document.body.innerHTML = '';
		wide = true;
		render();
		expect(bar().classList.contains('t-tabbar--wide')).toBe(true);
	});
});

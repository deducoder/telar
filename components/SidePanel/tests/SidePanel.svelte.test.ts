// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import SidePanel from '../SidePanel.svelte';
import SideNav from '../../SideNav/SideNav.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';

const text = (tag: string, cls: string, content: string) => createRawSnippet(() => ({ render: () => `<${tag} class="${cls}">${content}</${tag}>` }));
const body = text('p', 'content', 'Body');
const actions = createRawSnippet(() => ({ render: () => '<span><button class="t-btn">Reject</button><button class="t-btn t-btn--primary">Accept</button></span>' }));
const status = text('span', 't-badge t-badge--warning', '12 min left');

let mounted: Record<string, unknown>[] = [];

function viewport(wide: boolean) {
	window.matchMedia = ((query: string) => ({
		matches: wide && query.includes('min-width: 1024px'),
		media: query,
		addEventListener() {},
		removeEventListener() {}
	})) as unknown as typeof window.matchMedia;
}

/** A window of that width, for the queries of a media. */
function window_(width: number) {
	window.matchMedia = ((query: string) => ({
		matches: width >= Number(/min-width: (\d+)px/.exec(query)?.[1] ?? Infinity),
		media: query,
		addEventListener() {},
		removeEventListener() {}
	})) as unknown as typeof window.matchMedia;
}

function show(props: Record<string, unknown> = {}) {
	const calls = { onoptions: vi.fn(), onview: vi.fn(), onclose: vi.fn() };
	mounted.push(
		mount(SidePanel, {
			target: document.body,
			props: { title: 'Request 9QW2', time: '10:43 · 2 min ago', label: 'Detail', optionsLabel: 'Options', viewLabel: 'View in dialog', closeLabel: 'Close', status, children: body, actions, ...calls, ...props }
		})
	);
	flushSync();
	return calls;
}

beforeEach(() => {
	localStorage.clear();
	viewport(true);
	Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true });
});

afterEach(() => {
	for (const instance of mounted.splice(0)) unmount(instance);
	document.body.innerHTML = '';
});

describe('SidePanel on desktop', () => {
	it('is an aside t-sidepanel named by its label, with the head, the status, the body and the actions in that order', () => {
		show();
		const panel = document.querySelector('aside.t-sidepanel')!;
		expect(panel.getAttribute('aria-label')).toBe('Detail');
		expect(Array.from(panel.children).map((c) => c.className)).toEqual(['t-sidepanel-head', 't-badge t-badge--warning', 't-sidepanel-body', 't-sidepanel-acts t-decide']);
	});

	it('puts the title as h2 with the time under it, then options, view mode and close as buttons', () => {
		show();
		const head = document.querySelector('.t-sidepanel-head')!;
		expect(head.querySelector('h2')?.textContent).toBe('Request 9QW2');
		expect(head.querySelector('div > span')?.textContent).toBe('10:43 · 2 min ago');
		const buttons = Array.from(head.querySelectorAll('button'));
		expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(['Options', 'View in dialog', 'Close']);
		expect(buttons.every((b) => b.className === 't-iconbtn t-iconbtn--plain')).toBe(true);
	});

	it('calls what the product gave for each button', () => {
		const calls = show();
		const click = (label: string) => {
			document.querySelector(`[aria-label="${label}"]`)!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
			flushSync();
		};
		click('Options');
		click('View in dialog');
		click('Close');
		expect([calls.onoptions.mock.calls.length, calls.onview.mock.calls.length, calls.onclose.mock.calls.length]).toEqual([1, 1, 1]);
	});

	it('leaves out the status and the actions when there are none', () => {
		show({ status: undefined, actions: undefined });
		expect(Array.from(document.querySelector('.t-sidepanel')!.children).map((c) => c.className)).toEqual(['t-sidepanel-head', 't-sidepanel-body']);
	});

	it('collapses the side navigation while it is open and gives it back as it was when it closes', () => {
		const nav = mount(SideNav, {
			target: document.body,
			props: { label: 'Main', name: 'N', plan: 'P', groups: [], account: { href: '#', label: 'Account', icon: 'M0 0Z' }, collapseLabel: 'Collapse', expandLabel: 'Open', storageKey: 'n' }
		});
		mounted.push(nav);
		flushSync();
		const collapsed = () => document.querySelector('.t-sidenav')!.classList.contains('is-collapsed');
		expect(collapsed()).toBe(false);
		const panel = mount(SidePanel, { target: document.body, props: { title: 'T', label: 'D', optionsLabel: 'O', viewLabel: 'V', closeLabel: 'C', children: body } });
		flushSync();
		expect(collapsed()).toBe(true);
		unmount(panel);
		flushSync();
		expect(collapsed()).toBe(false);
		expect(localStorage.getItem('n')).toBeNull();
	});
});

describe('SidePanel below 1024', () => {
	it('opens the same content in a sheet, with no aside', () => {
		viewport(false);
		show();
		expect(document.querySelector('aside.t-sidepanel')).toBeNull();
		const sheet = document.querySelector('.t-sheet')!;
		expect(sheet.textContent).toContain('Request 9QW2');
		expect(sheet.textContent).toContain('10:43 · 2 min ago');
		expect(sheet.querySelector('.content')?.textContent).toBe('Body');
		expect(sheet.textContent).toContain('Accept');
	});

	it('puts no options button and no check in the head of the sheet, and calls nothing for options', () => {
		viewport(false);
		const calls = show();
		const head = document.querySelector('.t-sheet-head')!;
		expect(head.querySelector('[aria-label="Options"]')).toBeNull();
		expect(head.querySelector('.t-iconbtn--primary')).toBeNull();
		expect(Array.from(head.querySelectorAll('button')).map((b) => b.getAttribute('aria-label'))).toEqual(['Close']);
		expect(calls.onoptions).not.toHaveBeenCalled();
	});
});

describe('SidePanel options handler', () => {
	/** What the console says of the options, apart from the fixed form that leaves. */
	const said = (warn: { mock: { calls: unknown[][] } }) => warn.mock.calls.map(([text]) => String(text)).filter((text) => text.includes('onoptions'));

	beforeEach(forgetDeprecations);

	it('warns once while developing when onoptions is given and the sheet is drawn, since the sheet has no options button', () => {
		viewport(false);
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		show();
		show();
		expect(said(warn)).toHaveLength(1);
		warn.mockRestore();
	});

	it('does not warn on the desktop panel, which keeps its options button, nor when the sheet has no onoptions', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		show();
		unmount(mounted.pop()!);
		document.body.innerHTML = '';
		viewport(false);
		show({ onoptions: undefined });
		expect(said(warn)).toEqual([]);
		warn.mockRestore();
	});
});

describe('the fixed form of SidePanel, which leaves in v0.16.0', () => {
	let warn = vi.spyOn(console, 'warn');
	const development = mode.development;
	beforeEach(() => {
		forgetDeprecations();
		mode.development = true;
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		mode.development = development;
		warn.mockRestore();
	});

	/** What the console says, apart from the options that are not called. */
	const said = () => warn.mock.calls.map(([text]) => String(text)).filter((text) => !text.includes('onoptions'));
	const close = () => {
		document.querySelector<HTMLElement>('[aria-label="Close"]')!.click();
		flushSync();
	};

	const ZONES = 'SidePanel: `title` is deprecated, use `header`, `children` and `footer`; it is removed in v0.16.0.';
	const SHEET = 'SidePanel: the sheet it draws below 1024 with `title` is deprecated, use `Sheet` on a phone and `Dialog` on a tablet; it is removed in v0.16.0.';
	const DIALOG = 'SidePanel: the centered dialog it draws with `title` is deprecated, use `Dialog`; it is removed in v0.16.0.';

	it.each([
		['the panel beside the page, from 1024', 1024, 'panel', 'aside.t-sidepanel', ZONES],
		['the sheet of a phone', 390, 'panel', '.t-sheet', SHEET],
		['the sheet of a tablet, at 1023', 1023, 'panel', '.t-sheet', SHEET],
		['the centered dialog of a computer', 1440, 'dialog', '.t-dialog--view', DIALOG],
		['the centered dialog of a tablet', 834, 'dialog', '.t-dialog--view', DIALOG]
	])('works as %s and says what takes its place once, however many times it opens', (_, width, view, drawn, told) => {
		window_(width);
		const calls = show({ view, onoptions: undefined });
		show({ view, onoptions: undefined });
		expect(document.querySelectorAll(drawn).length).toBeGreaterThan(0);
		expect(said()).toEqual([told]);
		close();
		expect(calls.onclose).toHaveBeenCalledTimes(1);
	});

	it.each([
		['sheet', 390, 'panel'],
		['dialog', 1440, 'dialog']
	])('says nothing of its %s while it is closed', (_, width, view) => {
		window_(width);
		show({ view, open: false });
		expect(said()).toEqual([]);
	});

	it.each([
		['panel', 1440, 'panel', 'aside.t-sidepanel'],
		['sheet', 390, 'panel', '.t-sheet'],
		['dialog', 1440, 'dialog', '.t-dialog--view']
	])('says nothing in production as a %s, not even of the options', (_, width, view, drawn) => {
		window_(width);
		mode.development = false;
		show({ view });
		expect(document.querySelector(drawn)).not.toBeNull();
		expect(warn).not.toHaveBeenCalled();
	});

	it.each([390, 1023, 1024, 1440])('says nothing with zones in a window of %s', (width) => {
		window_(width);
		mounted.push(mount(SidePanel, { target: document.body, props: { label: 'Detail', children: body } }));
		flushSync();
		expect(document.querySelector('aside.t-sidepanel--zones')).not.toBeNull();
		expect(warn).not.toHaveBeenCalled();
	});

	it('says nothing with zones, with a head or without one', () => {
		for (const header of [body, undefined]) mounted.push(mount(SidePanel, { target: document.body, props: { label: 'Detail', header, children: body } }));
		flushSync();
		expect(document.querySelectorAll('.t-sidepanel--zones').length).toBe(2);
		expect(warn).not.toHaveBeenCalled();
	});
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount, type Component } from 'svelte';
import CommandPalette from '../../CommandPalette/CommandPalette.svelte';
import Menu from '../../Menu/Menu.svelte';
import PubHead from '../../PubHead/PubHead.svelte';
import Scanner from '../../Scanner/Scanner.svelte';
import SideNav from '../../SideNav/SideNav.svelte';
import SortableLinks from '../../SortableLinks/SortableLinks.svelte';
import TabBar from '../../TabBar/TabBar.svelte';
import Tracker from '../../Tracker/Tracker.svelte';
import WalletButton from '../../WalletButton/WalletButton.svelte';
import WideRows from '../../WideRows/WideRows.svelte';

let mounted: Record<string, unknown> | undefined;

beforeEach(() => {
	vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});

afterEach(() => {
	vi.unstubAllGlobals();
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

async function render(component: Component<never>, props: Record<string, unknown>) {
	mounted = mount(component, { target: document.body, props: props as never });
	flushSync();
	await tick();
}

/** The choice each link was given, by where it goes; `null` for the ones left to the rule of the stylesheet. */
const choices = () => Object.fromEntries([...document.querySelectorAll('a[href]')].map((link) => [link.getAttribute('href'), link.getAttribute('data-hold')]));

const trigger = createRawSnippet(() => ({ render: () => '<span>Open</span>' }));
const link = (id: string, hold?: 'menu' | 'none') => ({ id, value: id, label: id, title: id, icon: 'M1 1h1', href: `#${id}`, cells: {}, ...(hold && { hold }) });
const three = () => [link('kept', 'menu'), link('held', 'none'), link('left')];
const chosen = { '#kept': 'menu', '#held': 'none', '#left': null };

describe('the choice of a product for one link', () => {
	it('is taken by each tab', async () => {
		await render(TabBar as never, { tabs: three(), current: 0, label: 'Tabs' });
		expect(choices()).toEqual(chosen);
	});

	it('is taken by each item of the side navigation, the account too', async () => {
		await render(SideNav as never, { label: 'Nav', name: 'Name', plan: 'Plan', groups: [{ name: 'Group', items: [link('held', 'none'), link('left')] }], account: link('kept', 'menu'), collapseLabel: 'Fold', expandLabel: 'Unfold', storageKey: 'telar-hold-test' });
		expect(choices()).toEqual(chosen);
	});

	it('is taken by each sortable link', async () => {
		await render(SortableLinks as never, { items: three(), moveLabel: 'Move', announce: () => '' });
		expect(choices()).toEqual(chosen);
	});

	it('is taken by each wide row', async () => {
		await render(WideRows as never, { columns: [{ key: 'name', label: 'Name' }], rows: three(), cols: '1fr', label: 'Rows' });
		expect(choices()).toEqual(chosen);
	});

	it('is taken by each result of the palette', async () => {
		await render(CommandPalette as never, { open: true, label: 'Search', placeholder: 'Search', closeLabel: 'Close', recentLabel: 'Recent', storageKey: 'telar-hold-test', actionsLabel: 'Actions', shortcutsLabel: 'Go to', bestLabel: 'Best', noResultsLabel: () => '', shortcuts: three() });
		expect(choices()).toEqual(chosen);
	});

	it('is taken by each option of a menu and by its trigger', async () => {
		await render(Menu as never, { items: three(), trigger, label: 'Menu', triggerHref: '#trigger', triggerHold: 'menu' });
		expect(choices()).toEqual({ ...chosen, '#trigger': 'menu' });
	});

	it('is taken by the tracker', async () => {
		await render(Tracker as never, { href: '#kept', label: 'Status', status: 'Status', steps: ['One'], step: 1, stepsLabel: 'Steps', hold: 'menu' });
		expect(choices()).toEqual({ '#kept': 'menu' });
	});

	it('is taken by the wallet button', async () => {
		await render(WalletButton as never, { href: '#kept', label: 'Wallet', images: { es: { light: 'a.svg', dark: 'b.svg' } }, language: 'es', hold: 'menu' });
		expect(choices()).toEqual({ '#kept': 'menu' });
	});

	it('is taken by each link of the public head', async () => {
		await render(PubHead as never, { langLabel: 'Language', historyLabel: 'History', langHref: '#kept', historyHref: '#left', langHold: 'menu' });
		expect(choices()).toEqual({ '#kept': 'menu', '#left': null });
		unmount(mounted!);
		await render(PubHead as never, { langLabel: 'Language', historyLabel: 'History', historyHref: '#held', historyHold: 'none' });
		expect(choices()).toEqual({ '#held': 'none' });
	});

	it('is taken by the close link of the scanner', async () => {
		Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: () => new Promise(() => {}) } });
		await render(Scanner as never, { closeLabel: 'Close', closeHref: '#kept', closeHold: 'menu', torchLabel: 'Torch', hint: 'Hint', typeLabel: 'Type', deniedTitle: 'Denied', deniedText: 'Denied', detector: { interval: 100, detect: async () => null } });
		expect(choices()).toEqual({ '#kept': 'menu' });
	});
});

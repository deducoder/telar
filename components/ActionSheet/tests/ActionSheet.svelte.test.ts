// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import ActionSheet from '../ActionSheet.svelte';
import HeadPill from '../../HeadPill/HeadPill.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';

const trigger = createRawSnippet(() => ({ render: () => '<span>More</span>' }));
const actions = [
	{ value: 'delete', label: 'Delete', danger: true },
	{ value: 'edit', label: 'Edit', icon: 'M0 0h10v10z' },
	{ value: 'share', label: 'Share' }
];

let mounted: Record<string, unknown> | undefined;

function viewport(width: number) {
	window.matchMedia = ((query: string) => ({
		matches: query.includes('min-width: 1024px') && width >= 1024,
		media: query,
		addEventListener() {},
		removeEventListener() {}
	})) as unknown as typeof window.matchMedia;
}

function setup(props: Record<string, unknown> = {}) {
	const onselect = vi.fn();
	mounted = mount(ActionSheet, {
		target: document.body,
		props: { label: 'Actions', title: 'Item one', closeLabel: 'Close', actions, trigger, onselect, ...props }
	});
	flushSync();
	return { onselect };
}

const opener = () => document.querySelector('button[aria-haspopup]') as HTMLButtonElement;
const sheet = () => document.querySelector('.t-actsheet') as HTMLElement | null;
const picks = () => Array.from(document.querySelectorAll<HTMLElement>('.t-actsheet > button'));

async function openSheet() {
	opener().click();
	flushSync();
	await tick();
}

const pointer = (type: string, y: number, target: Element) => {
	target.dispatchEvent(new MouseEvent(type, { clientY: y, bubbles: true }));
	flushSync();
};

beforeEach(() => {
	viewport(390);
	vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
		() => ({ top: 0, bottom: 300, height: 300, left: 0, right: 0, width: 0, x: 0, y: 0, toJSON() {} }) as DOMRect
	);
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.restoreAllMocks();
});

describe('ActionSheet on mobile', () => {
	it('opens with the close button on the left, the item name in the middle and no Cancel', async () => {
		setup();
		expect(sheet()).toBeNull();
		await openSheet();
		const head = sheet()!.querySelector('.t-sheet-head')!;
		expect(head.firstElementChild?.getAttribute('aria-label')).toBe('Close');
		expect(head.querySelector('h4')?.textContent).toBe('Item one');
		expect(sheet()!.textContent).not.toMatch(/cancel/i);
		expect(sheet()!.getAttribute('role')).toBe('dialog');
	});

	it('moves the focus to the first action', async () => {
		setup();
		await openSheet();
		expect(document.activeElement).toBe(picks()[0]);
		expect(picks()[0].textContent).toBe('Edit');
	});

	it('puts the destructive action last, separated', async () => {
		setup();
		await openSheet();
		expect(picks().map((b) => b.textContent)).toEqual(['Edit', 'Share', 'Delete']);
		expect(picks()[2].classList.contains('danger')).toBe(true);
		expect(picks()[2].previousElementSibling?.tagName).toBe('HR');
		expect(picks()[2].previousElementSibling?.getAttribute('style')).toBeNull();
	});

	it('chooses an action and closes', async () => {
		const { onselect } = setup();
		await openSheet();
		picks()[1].click();
		flushSync();
		expect(onselect).toHaveBeenCalledWith('share');
		expect(sheet()).toBeNull();
	});

	it('closes with the X, with Escape and by tapping outside', async () => {
		setup();
		await openSheet();
		(sheet()!.querySelector('.t-sheet-head button') as HTMLElement).click();
		flushSync();
		expect(sheet()).toBeNull();
		await openSheet();
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		flushSync();
		expect(sheet()).toBeNull();
		await openSheet();
		(document.querySelector('.t-veil') as HTMLElement).click();
		flushSync();
		expect(sheet()).toBeNull();
	});

	it('closes when dragged down more than a third of its height', async () => {
		setup();
		await openSheet();
		const grab = sheet()!.querySelector('.grab')!;
		pointer('pointerdown', 100, grab);
		pointer('pointermove', 250, grab);
		pointer('pointerup', 250, grab);
		expect(sheet()).toBeNull();
	});

	it('closes when released faster than 0.5 px/ms', async () => {
		setup();
		await openSheet();
		const grab = sheet()!.querySelector('.grab')!;
		const now = vi.spyOn(performance, 'now');
		now.mockReturnValue(0);
		pointer('pointerdown', 100, grab);
		now.mockReturnValue(40);
		pointer('pointermove', 160, grab);
		pointer('pointerup', 160, grab);
		expect(sheet()).toBeNull();
	});

	it('stays open and returns to place after a short slow drag', async () => {
		setup();
		await openSheet();
		const grab = sheet()!.querySelector('.grab')!;
		const now = vi.spyOn(performance, 'now');
		now.mockReturnValue(0);
		pointer('pointerdown', 100, grab);
		now.mockReturnValue(1000);
		pointer('pointermove', 140, grab);
		expect(sheet()!.style.transform).toBe('translateY(40px)');
		pointer('pointerup', 140, grab);
		expect(sheet()).not.toBeNull();
		expect(sheet()!.style.transform).toBe('');
	});
});

describe('ActionSheet from 1024 up', () => {
	it('is a menu from 1024 up', async () => {
		viewport(1024);
		const { onselect } = setup();
		opener().click();
		flushSync();
		await tick();
		expect(document.querySelector('.t-menu-wrap:not(.is-closed) [role="menu"]')).not.toBeNull();
		expect(sheet()).toBeNull();
		const options = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'));
		expect(options.map((o) => o.textContent)).toEqual(['Edit', 'Share', 'Delete']);
		options[0].click();
		flushSync();
		expect(onselect).toHaveBeenCalledWith('edit');
	});

	it('stays a sheet on a tablet', async () => {
		viewport(768);
		setup();
		await openSheet();
		expect(sheet()).not.toBeNull();
		expect(document.querySelector('.t-menu-wrap:not(.is-closed) [role="menu"]')).toBeNull();
	});
});

describe('ActionSheet with an option that does not apply now', () => {
	const off = [
		{ value: 'edit', label: 'Edit' },
		{ value: 'delete', label: 'Delete', danger: true, off: true, reason: 'It has 4 items.' }
	];

	it('marks it off, keeps it focusable and links its reason on mobile', async () => {
		const { onselect } = setup({ actions: off });
		await openSheet();
		const del = picks()[1];
		expect(del.classList.contains('is-off')).toBe(true);
		expect(del.getAttribute('aria-disabled')).toBe('true');
		expect(del.hasAttribute('disabled')).toBe(false);
		const small = del.querySelector('.t-menu-two > small') as HTMLElement;
		expect(small.textContent).toBe('It has 4 items.');
		expect(del.getAttribute('aria-describedby')).toBe(small.id);
		del.click();
		flushSync();
		expect(onselect).not.toHaveBeenCalled();
		expect(sheet()).not.toBeNull();
	});

	it('hands the same rule to the menu from 1024 up', async () => {
		viewport(1024);
		const { onselect } = setup({ actions: off });
		opener().click();
		flushSync();
		await tick();
		const del = document.querySelectorAll<HTMLElement>('[role="menuitem"]')[1];
		expect(del.classList.contains('is-off')).toBe(true);
		expect(del.getAttribute('aria-disabled')).toBe('true');
		del.click();
		flushSync();
		expect(onselect).not.toHaveBeenCalled();
	});
});

describe('ActionSheet, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		forgetDeprecations();
		mode.development = true;
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});

	it('warns once in development that it is removed in v0.16.0 and to use Sheet, and works the same', async () => {
		const { onselect } = setup();
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ onselect });
		expect(warn.mock.calls).toEqual([['ActionSheet: `ActionSheet` is deprecated, use `Sheet`; it is removed in v0.16.0.']]);
		await openSheet();
		picks()[0].click();
		expect(onselect).toHaveBeenCalledWith('edit');
	});

	it('does not warn in production', () => {
		mode.development = false;
		setup();
		expect(opener()).not.toBeNull();
		expect(warn).not.toHaveBeenCalled();
		mode.development = true;
	});

	it('does not tell the product that uses the actions of a HeadPill, which draws it inside: it only hears of the actions', () => {
		mounted = mount(HeadPill, {
			target: document.body,
			props: { label: 'Page', actions: [{ label: 'More', icon: 'M0 0h10v10z', menu: { title: 'Page', closeLabel: 'Close', actions } }] }
		});
		flushSync();
		expect(opener()).not.toBeNull();
		expect(warn.mock.calls).toEqual([['HeadPill: `actions` is deprecated, use `children`; it is removed in v0.16.0.']]);
	});
});

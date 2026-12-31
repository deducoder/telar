// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import Menu from '../Menu.svelte';

const trigger = createRawSnippet(() => ({ render: () => '<span>Options</span>' }));
const items = [
	{ value: 'rename', label: 'Rename' },
	{ value: 'share', label: 'Share' },
	{ value: 'archive', label: 'Archive' },
	{ value: 'delete', label: 'Delete', danger: true, separated: true }
];

let mounted: Record<string, unknown> | undefined;
let mounted2: Record<string, unknown>;

function setup(props: Record<string, unknown> = {}) {
	const onselect = vi.fn();
	mounted = mount(Menu, {
		target: document.body,
		props: { label: 'More', items, trigger, onselect, ...props }
	});
	flushSync();
	return { onselect };
}

const button = () => document.querySelector('button[aria-haspopup="menu"]') as HTMLButtonElement;
// A closed menu stays in the page, folded into its trigger, so only an open one counts.
const menu = () => document.querySelector('.t-menu-wrap:not(.is-closed) [role="menu"]') as HTMLElement | null;
const wrap = () => document.querySelector('.t-menu-wrap') as HTMLElement | null;
const options = () => Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'));

async function openMenu() {
	button().click();
	flushSync();
	await tick();
}

const press = (key: string) => {
	const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
	(document.activeElement ?? document.body).dispatchEvent(event);
	flushSync();
	return event;
};

beforeEach(() => {
	Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.restoreAllMocks();
});

describe('Menu that opens from its trigger', () => {
	it('is a wrap with its shadow and its menu, which holds the fill, and is closed until it is opened', async () => {
		setup();
		expect(wrap()!.classList.contains('is-closed')).toBe(true);
		expect((wrap() as HTMLElement & { inert: boolean }).inert).toBe(true);
		const [shadow, panel] = [...wrap()!.children];
		expect(shadow.className).toBe('t-menu-shadow');
		expect(panel.className).toBe('t-menu');
		expect(panel.getAttribute('role')).toBe('menu');
		expect(panel.firstElementChild!.className).toBe('t-menu-fill');
		await openMenu();
		expect(wrap()!.classList.contains('is-closed')).toBe(false);
		expect((wrap() as HTMLElement & { inert: boolean }).inert).toBe(false);
		press('Escape');
		expect(wrap()!.classList.contains('is-closed')).toBe(true);
	});

	it('opens from the left corner of the trigger when it is aligned to its left edge', async () => {
		setup();
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
			const isPanel = this.classList.contains('t-menu');
			return { left: 0, right: isPanel ? 220 : 40, top: 0, bottom: 40, width: isPanel ? 220 : 40, height: isPanel ? 120 : 40, x: 0, y: 0, toJSON() {} } as DOMRect;
		});
		await openMenu();
		await tick();
		expect(wrap()!.classList.contains('t-menu-wrap--start')).toBe(true);
	});
});

describe('Menu', () => {
	it('opens from its button, focuses the first option and exposes the menu roles', async () => {
		setup();
		expect(menu()).toBeNull();
		expect(button().getAttribute('aria-expanded')).toBe('false');
		expect(button().getAttribute('aria-label')).toBe('More');
		await openMenu();
		expect(button().getAttribute('aria-expanded')).toBe('true');
		expect(menu()?.classList.contains('t-menu')).toBe(true);
		expect(options().map((o) => o.textContent)).toEqual(['Rename', 'Share', 'Archive', 'Delete']);
		expect(document.activeElement).toBe(options()[0]);
		expect(options()[3].classList.contains('danger')).toBe(true);
		expect(document.querySelectorAll('.t-menu hr')).toHaveLength(1);
	});

	it('moves with the arrows, wrapping at the ends', async () => {
		setup();
		await openMenu();
		press('ArrowDown');
		expect(document.activeElement).toBe(options()[1]);
		press('ArrowUp');
		press('ArrowUp');
		expect(document.activeElement).toBe(options()[3]);
		press('ArrowDown');
		expect(document.activeElement).toBe(options()[0]);
	});

	it('goes to the ends with Home and End', async () => {
		setup();
		await openMenu();
		press('End');
		expect(document.activeElement).toBe(options()[3]);
		press('Home');
		expect(document.activeElement).toBe(options()[0]);
	});

	it('jumps to the option that starts with the typed letter', async () => {
		setup();
		await openMenu();
		press('a');
		expect(document.activeElement).toBe(options()[2]);
		press('D');
		expect(document.activeElement).toBe(options()[3]);
	});

	it('chooses with Enter or Space, closes and returns the focus to the button', async () => {
		const { onselect } = setup();
		await openMenu();
		press('ArrowDown');
		press('Enter');
		await tick();
		expect(onselect).toHaveBeenCalledWith('share');
		expect(menu()).toBeNull();
		expect(document.activeElement).toBe(button());
		await openMenu();
		press(' ');
		await tick();
		expect(onselect).toHaveBeenLastCalledWith('rename');
	});

	it('chooses with a click', async () => {
		const { onselect } = setup();
		await openMenu();
		options()[2].click();
		flushSync();
		expect(onselect).toHaveBeenCalledWith('archive');
		expect(menu()).toBeNull();
	});

	it.each(['Escape', 'Tab'])('closes on %s and returns the focus to the button', async (key) => {
		const { onselect } = setup();
		await openMenu();
		press(key);
		await tick();
		expect(menu()).toBeNull();
		expect(onselect).not.toHaveBeenCalled();
		expect(document.activeElement).toBe(button());
	});

	it('closes when tapping outside and keeps open when tapping inside', async () => {
		setup();
		await openMenu();
		menu()!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
		flushSync();
		expect(menu()).not.toBeNull();
		document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
		flushSync();
		await tick();
		expect(menu()).toBeNull();
		expect(document.activeElement).toBe(button());
	});

	it('opens downward when it fits below the button', async () => {
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
			const box = this.getAttribute('role') === 'menu' ? { top: 0, bottom: 200, height: 200 } : { top: 100, bottom: 140, height: 40 };
			return { ...box, left: 0, right: 0, width: 0, x: 0, y: box.top, toJSON() {} } as DOMRect;
		});
		setup();
		await openMenu();
		expect(wrap()!.style.top).not.toBe('');
		expect(wrap()!.style.bottom).toBe('');
	});

	it('opens upward when it does not fit below the button', async () => {
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
			const box = this.getAttribute('role') === 'menu' ? { top: 0, bottom: 200, height: 200 } : { top: 700, bottom: 740, height: 40 };
			return { ...box, left: 0, right: 0, width: 0, x: 0, y: box.top, toJSON() {} } as DOMRect;
		});
		setup();
		await openMenu();
		expect(wrap()!.style.bottom).not.toBe('');
		expect(wrap()!.style.top).toBe('');
	});
});

describe('item icons', () => {
	it('draws the icon of an item that has one, before its label', async () => {
		setup({ items: [{ value: 'a', label: 'Rename', icon: 'M0 0h10v10z' }, { value: 'b', label: 'Share' }] });
		await openMenu();
		const [first, second] = options();
		expect(first.querySelector('svg.t-ico path')?.getAttribute('d')).toBe('M0 0h10v10z');
		expect(first.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
		expect(second.querySelector('svg')).toBeNull();
		expect(first.textContent).toBe('Rename');
	});
});

describe('disabled option with its reason', () => {
	const off = [
		{ value: 'rename', label: 'Rename' },
		{ value: 'delete', label: 'Delete', danger: true, separated: true, off: true, reason: 'It has 4 items. Move or delete them first.' },
		{ value: 'lock', label: 'Lock', off: true }
	];

	it('marks the option as off, announced as disabled but still focusable', async () => {
		setup({ items: off });
		await openMenu();
		const [, del, lock] = options();
		for (const option of [del, lock]) {
			expect(option.classList.contains('is-off')).toBe(true);
			expect(option.getAttribute('aria-disabled')).toBe('true');
			expect(option.hasAttribute('disabled')).toBe(false);
		}
		expect(options()[0].hasAttribute('aria-disabled')).toBe(false);
		expect(del.classList.contains('danger')).toBe(true);
	});

	it('puts the reason in a second line linked with aria-describedby', async () => {
		setup({ items: off });
		await openMenu();
		const [, del, lock] = options();
		const small = del.querySelector('.t-menu-two > small') as HTMLElement;
		expect(small.textContent).toBe('It has 4 items. Move or delete them first.');
		expect(del.querySelector('.t-menu-two')?.firstChild?.textContent).toBe('Delete');
		expect(del.getAttribute('aria-describedby')).toBe(small.id);
		expect(small.id).not.toBe('');
		expect(lock.querySelector('.t-menu-two')).toBeNull();
		expect(lock.hasAttribute('aria-describedby')).toBe(false);
	});

	it('does nothing on a click, Enter or Space, and the menu stays open', async () => {
		const { onselect } = setup({ items: off });
		await openMenu();
		options()[1].click();
		flushSync();
		press('ArrowDown');
		expect(document.activeElement).toBe(options()[1]);
		press('Enter');
		press(' ');
		await tick();
		expect(onselect).not.toHaveBeenCalled();
		expect(menu()).not.toBeNull();
	});

	it('still reaches the option with the arrows and the typed letter', async () => {
		setup({ items: off });
		await openMenu();
		press('ArrowDown');
		expect(document.activeElement).toBe(options()[1]);
		press('ArrowDown');
		expect(document.activeElement).toBe(options()[2]);
		press('d');
		expect(document.activeElement).toBe(options()[1]);
	});

	it('keeps the ids of two menus apart', async () => {
		setup({ items: off });
		mounted2 = mount(Menu, { target: document.body, props: { label: 'Other', items: off, trigger } });
		flushSync();
		const buttons = document.querySelectorAll<HTMLElement>('button[aria-haspopup="menu"]');
		buttons[0].click();
		buttons[1].click();
		flushSync();
		await tick();
		const ids = Array.from(document.querySelectorAll('.t-menu-two > small')).map((e) => e.id);
		expect(ids).toHaveLength(2);
		expect(new Set(ids).size).toBe(2);
		unmount(mounted2);
	});

	describe('options that are links', () => {
		const links = [
			{ value: 'one', label: 'Line one', href: 'https://example.com/1', target: '_blank' },
			{ value: 'two', label: 'Line two', href: '/two' },
			{ value: 'rename', label: 'Rename' }
		];

		it('renders an option with href as a menuitem link with its href and target', async () => {
			setup({ items: links });
			await openMenu();
			const [one, two, plain] = options();
			expect(one.tagName).toBe('A');
			expect(one.getAttribute('href')).toBe('https://example.com/1');
			expect(one.getAttribute('target')).toBe('_blank');
			expect(one.getAttribute('rel')).toBe('noopener noreferrer');
			expect(two.tagName).toBe('A');
			expect(two.hasAttribute('target')).toBe(false);
			expect(two.hasAttribute('rel')).toBe(false);
			expect(plain.tagName).toBe('BUTTON');
		});

		it('opens as before from its trigger and reaches the links with the keys', async () => {
			setup({ items: links });
			await openMenu();
			expect(document.activeElement).toBe(options()[0]);
			press('ArrowDown');
			expect(document.activeElement).toBe(options()[1]);
			press('r');
			expect(document.activeElement).toBe(options()[2]);
			press('l');
			expect(document.activeElement).toBe(options()[0]);
		});

		it('tapping a link closes the menu, tells the product and keeps the navigation', async () => {
			const { onselect } = setup({ items: links });
			await openMenu();
			const event = new MouseEvent('click', { bubbles: true, cancelable: true });
			options()[1].dispatchEvent(event);
			flushSync();
			expect(event.defaultPrevented).toBe(false);
			expect(menu()).toBeNull();
			expect(onselect).toHaveBeenCalledWith('two');
		});

		it('Enter on a link follows it instead of only closing', async () => {
			const { onselect } = setup({ items: links });
			await openMenu();
			const click = vi.spyOn(options()[0], 'click').mockImplementation(() => {});
			press('Enter');
			expect(click).toHaveBeenCalled();
		});
	});
});

describe('Menu with a link trigger', () => {
	afterEach(() => {
		if (mounted) unmount(mounted);
		mounted = undefined;
		document.body.innerHTML = '';
	});
	const link = () => document.querySelector('a[aria-haspopup="menu"]') as HTMLAnchorElement;

	it('renders its trigger as an <a> to that address, with the trigger class and its name', () => {
		setup({ triggerHref: '?whatsapp', triggerClass: 't-iconbtn' });
		expect(link().getAttribute('href')).toBe('?whatsapp');
		expect(link().classList.contains('t-iconbtn')).toBe(true);
		expect(link().getAttribute('aria-label')).toBe('More');
		expect(link().getAttribute('aria-expanded')).toBe('false');
		expect(button()).toBeNull();
	});

	it('opens the menu and does not navigate when script runs', async () => {
		setup({ triggerHref: '?whatsapp' });
		const click = new MouseEvent('click', { bubbles: true, cancelable: true });
		link().dispatchEvent(click);
		flushSync();
		await tick();
		expect(click.defaultPrevented).toBe(true);
		expect(link().getAttribute('aria-expanded')).toBe('true');
		expect(menu()).not.toBeNull();
	});

	it('closes with Escape and takes the focus back to the link', async () => {
		setup({ triggerHref: '?whatsapp' });
		link().click();
		flushSync();
		await tick();
		press('Escape');
		await tick();
		expect(link().getAttribute('aria-expanded')).toBe('false');
		expect(document.activeElement).toBe(link());
	});
});

describe('a Menu whose options are one choice', () => {
	const by = [
		{ value: 'name', label: 'Name', checked: false },
		{ value: 'price', label: 'Price', checked: true, mark: 'M1 1Z' },
		{ value: 'day', label: 'Day', checked: true }
	];

	it('says which one is chosen, with its mark at the end, and is moved through as any other', async () => {
		const { onselect } = setup({ items: by });
		await openMenu();
		const all = Array.from(menu()!.querySelectorAll<HTMLElement>('[role="menuitemradio"]'));
		expect(all.map((one) => one.getAttribute('aria-checked'))).toEqual(['false', 'true', 'true']);
		expect(all.map((one) => one.querySelector('svg.t-menu-mark path')?.getAttribute('d'))).toEqual([undefined, 'M1 1Z', 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z']);
		expect(all[1].lastElementChild?.matches('.t-menu-mark')).toBe(true);
		expect(document.activeElement).toBe(all[0]);
		press('ArrowDown');
		press('Enter');
		expect(onselect).toHaveBeenCalledWith('price');
	});
});

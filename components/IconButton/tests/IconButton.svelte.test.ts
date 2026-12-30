// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import IconButton from '../IconButton.svelte';

const icon = createRawSnippet(() => ({ render: () => '<svg class="t-ico" aria-hidden="true"></svg>' }));
let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	if (mounted) unmount(mounted);
	const state = $state<Record<string, unknown>>({ label: 'Copiar enlace', children: icon, ...props });
	mounted = mount(IconButton, { target: document.body, props: state as never });
	flushSync();
	return state;
}

const button = () => document.querySelector('.t-iconbtn') as HTMLButtonElement;
const tip = () => document.querySelector('.t-tip') as HTMLElement;
const shown = () => tip().style.visibility === 'visible';
const ring = () => button().querySelector('.t-spin:not(.is-out)');
const wait = (ms: number) => {
	vi.advanceTimersByTime(ms);
	flushSync();
};
/** A pointer over the button, as the browser says it to everything around it too. */
const over = (type: 'pointerenter' | 'pointerleave') => {
	for (const one of [button().parentElement!, button()]) one.dispatchEvent(Object.assign(new Event(type), { pointerType: 'mouse' }));
	flushSync();
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
});

describe('IconButton', () => {
	it('is the icon button of Telar with its name and its icon, and nothing else inside', () => {
		setup();
		expect(button().tagName).toBe('BUTTON');
		expect(button().type).toBe('button');
		expect(button().className).toBe('t-iconbtn');
		expect(button().getAttribute('aria-label')).toBe('Copiar enlace');
		expect([...button().children].map((one) => one.tagName)).toEqual(['svg']);
	});

	it.each([
		[{ variant: 'tonal' }, 't-iconbtn'],
		[{ variant: 'primary' }, 't-iconbtn t-iconbtn--primary'],
		[{ variant: 'secondary' }, 't-iconbtn t-iconbtn--secondary'],
		[{ variant: 'text' }, 't-iconbtn t-iconbtn--plain'],
		[{ variant: 'float' }, 't-iconbtn t-iconbtn--float'],
		[{ danger: true }, 't-iconbtn t-iconbtn--danger'],
		[{ variant: 'text', danger: true }, 't-iconbtn t-iconbtn--plain t-iconbtn--danger'],
		[{ variant: 'primary', large: true }, 't-iconbtn t-iconbtn--primary t-iconbtn--large'],
		[{ variant: 'text', small: true }, 't-iconbtn t-iconbtn--plain t-iconbtn--small'],
		[{ large: true, small: true }, 't-iconbtn t-iconbtn--small']
	])('takes the classes of its form and size: %o', (props, classes) => {
		setup(props);
		expect(button().className).toBe(classes);
	});

	it('takes the attributes and the handlers of a button', () => {
		const onclick = vi.fn();
		setup({ onclick, type: 'submit', name: 'next', id: 'go', 'aria-expanded': 'false', 'data-x': '1' });
		expect(Object.fromEntries(['type', 'name', 'id', 'aria-expanded', 'data-x'].map((name) => [name, button().getAttribute(name)]))).toEqual({ type: 'submit', name: 'next', id: 'go', 'aria-expanded': 'false', 'data-x': '1' });
		button().click();
		expect(onclick).toHaveBeenCalledOnce();
	});

	it('shows its name after 500 ms of pointer or at once with the focus of the keyboard, hidden from a screen reader that already hears it', () => {
		setup();
		expect([tip().textContent!.trim(), tip().getAttribute('aria-hidden'), shown()]).toEqual(['Copiar enlace', 'true', false]);
		over('pointerenter');
		wait(499);
		expect(shown()).toBe(false);
		wait(1);
		expect(shown()).toBe(true);
		over('pointerleave');
		wait(100);
		expect(shown()).toBe(false);
		button().focus();
		flushSync();
		expect(shown()).toBe(true);
		button().blur();
		flushSync();
		expect(shown()).toBe(false);
	});
});

describe('IconButton with an address', () => {
	it('is a link with the same classes and its name', () => {
		setup({ href: '/ajustes', variant: 'secondary', large: true, target: '_blank', rel: 'noopener' });
		expect(button().tagName).toBe('A');
		expect(button().className).toBe('t-iconbtn t-iconbtn--secondary t-iconbtn--large');
		expect(['href', 'target', 'rel', 'aria-label', 'type'].map((name) => button().getAttribute(name))).toEqual(['/ajustes', '_blank', 'noopener', 'Copiar enlace', null]);
	});

	it('is a disabled button when it cannot be used, with no address to follow', () => {
		setup({ href: '/ajustes', target: '_blank', disabled: true });
		expect(button().tagName).toBe('BUTTON');
		expect(button().disabled).toBe(true);
		expect(button().hasAttribute('target')).toBe(false);
		expect(document.querySelector('a')).toBeNull();
	});

	it('is not followed while it waits', () => {
		const onclick = vi.fn((event: Event) => event.preventDefault());
		const state = setup({ href: '/ajustes', busy: true, onclick });
		const click = () => {
			const event = new MouseEvent('click', { bubbles: true, cancelable: true });
			button().dispatchEvent(event);
			return event.defaultPrevented;
		};
		expect(click()).toBe(true);
		expect(onclick).not.toHaveBeenCalled();
		expect(button().getAttribute('aria-disabled')).toBe('true');
		state.busy = false;
		flushSync();
		click();
		expect(onclick).toHaveBeenCalledOnce();
	});
});

describe('IconButton that waits', () => {
	it('shows the ring in place of its icon only past 300 ms, and keeps its focus and its name', () => {
		const state = setup({ busy: false });
		const own = button().querySelector('svg');
		button().focus();
		state.busy = true;
		flushSync();
		expect([button().getAttribute('aria-disabled'), button().hasAttribute('aria-busy'), ring()]).toEqual(['true', false, null]);
		wait(299);
		expect(ring()).toBeNull();
		wait(1);
		expect(ring()).not.toBeNull();
		expect(button().className).toBe('t-iconbtn is-busy');
		expect([button().getAttribute('aria-busy'), button().getAttribute('aria-label'), button().hasAttribute('disabled')]).toEqual(['true', 'Copiar enlace', false]);
		expect(document.activeElement).toBe(button());
		state.busy = false;
		flushSync();
		expect([ring(), button().hasAttribute('aria-busy'), button().hasAttribute('aria-disabled')]).toEqual([null, false, false]);
		expect(button().querySelector('svg'), 'the icon of the product is never made again').toBe(own);
	});

	it('ignores taps and does not send its form again, from the first instant', () => {
		const [onclick, sent] = [vi.fn(), vi.fn((event: Event) => event.preventDefault())];
		const form = document.body.appendChild(document.createElement('form'));
		form.addEventListener('submit', sent);
		const state = setup({ type: 'submit', busy: true, onclick });
		form.append(button().parentElement!);
		button().click();
		wait(300);
		button().click();
		expect([onclick.mock.calls.length, sent.mock.calls.length]).toEqual([0, 0]);
		state.busy = false;
		flushSync();
		button().click();
		expect([onclick.mock.calls.length, sent.mock.calls.length]).toEqual([1, 1]);
	});
});

describe('IconButton disabled that waits', () => {
	/** The button as the document has it, without the ids of each mount. */
	const look = () => button().outerHTML.replace(/<!--.*?-->/g, '').replace(/ (id|aria-describedby)="[^"]*"/g, '');
	const offOnly = (props: Record<string, unknown> = {}) => {
		setup({ disabled: true, busy: false, ...props });
		return look();
	};

	it.each([['a button', {}], ['one with an address', { href: '/ajustes' }]])('is exactly %s that is only disabled, however long it waits', (_, props) => {
		const only = offOnly(props);
		setup({ disabled: true, busy: true, ...props });
		expect(look()).toBe(only);
		wait(1000);
		expect(look()).toBe(only);
		expect([button().tagName, button().hasAttribute('aria-busy'), button().hasAttribute('aria-disabled'), ring()]).toEqual(['BUTTON', false, false, null]);
	});

	it('shows its wait 300 ms after it stops being disabled while it still waits', () => {
		const state = setup({ disabled: true, busy: true });
		wait(1000);
		state.disabled = false;
		flushSync();
		wait(299);
		expect(ring()).toBeNull();
		wait(1);
		expect(ring()).not.toBeNull();
		expect([button().classList.contains('is-busy'), button().getAttribute('aria-busy')]).toEqual([true, 'true']);
	});

	it('goes to looking only disabled when it becomes disabled while it shows its wait', () => {
		const only = offOnly();
		const state = setup({ busy: true });
		wait(300);
		state.disabled = true;
		flushSync();
		expect([button().hasAttribute('aria-busy'), button().hasAttribute('aria-disabled'), ring()]).toEqual([false, false, null]);
		wait(1000);
		expect(look()).toBe(only);
	});
});

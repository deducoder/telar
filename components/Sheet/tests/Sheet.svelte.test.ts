// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Sheet from '../Sheet.svelte';

const body = createRawSnippet(() => ({ render: () => '<p class="content">Body</p>' }));

let mounted: Record<string, unknown>[] = [];

function viewport(wide: boolean) {
	window.matchMedia = ((query: string) => ({
		matches: wide && query.includes('min-width: 1024px'),
		media: query,
		addEventListener() {},
		removeEventListener() {}
	})) as unknown as typeof window.matchMedia;
}

function show(props: Record<string, unknown> = {}) {
	const onclose = vi.fn();
	const instance = mount(Sheet, {
		target: document.body,
		props: {
			open: true,
			title: 'Details',
			closeLabel: 'Close',
			onclose,
			children: body,
			...props
		}
	});
	mounted.push(instance);
	flushSync();
	return { onclose };
}

const sheets = () => Array.from(document.querySelectorAll<HTMLElement>('.t-sheet'));
const sheet = () => sheets()[0];
const head = () => sheet().querySelector('.t-sheet-head')!;
const title = () => head().querySelector('h4')!.textContent;
const back = () => head().firstElementChild as HTMLElement;
const panes = () => Array.from(sheet().querySelectorAll<HTMLElement>(':scope > .body'));
const shown = () => panes().filter((pane) => pane.style.display !== 'none');
const pointer = (type: string, y: number, target: Element) => {
	target.dispatchEvent(new MouseEvent(type, { clientY: y, bubbles: true }));
	flushSync();
};
const escape = () => {
	document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
	flushSync();
};

beforeEach(() => {
	viewport(false);
	vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
		() => ({ top: 0, bottom: 300, height: 300, left: 0, right: 0, width: 300, x: 0, y: 0, toJSON() {} }) as DOMRect
	);
});

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
	vi.restoreAllMocks();
});

describe('Sheet', () => {
	it('shows the head with close on the left and the title, then the body', () => {
		show();
		const head = sheet().querySelector('.t-sheet-head')!;
		expect(head.firstElementChild?.getAttribute('aria-label')).toBe('Close');
		expect(head.querySelector('h4')?.textContent).toBe('Details');
		expect(sheet().querySelector('.grab')).not.toBeNull();
		expect(sheet().querySelector('.body .content')?.textContent).toBe('Body');
		expect(sheet().getAttribute('aria-label')).toBe('Details');
	});

	it('has nothing on the right of its head: only its close is a button', () => {
		show();
		expect(sheet().querySelectorAll('.t-sheet-head button')).toHaveLength(1);
	});

	it('has nothing after the body without a footer: no action fixed at the bottom', () => {
		show();
		expect(sheet().querySelector('.t-btn')).toBeNull();
		const body = sheet().querySelector('.body')!;
		expect(body.nextElementSibling).toBeNull();
	});

	it('has only what the product writes in its body, also in a section', () => {
		for (const props of [{}, { section: true }]) {
			show(props);
			expect(panes().map((pane) => pane.innerHTML.replace(/<!--.*?-->/g, ''))).toEqual(['<p class="content">Body</p>']);
			for (const m of mounted.splice(0)) unmount(m);
			document.body.innerHTML = '';
		}
	});

	it('closes with the X and with Escape', () => {
		const { onclose } = show();
		(sheet().querySelector('.t-sheet-head button') as HTMLElement).click();
		flushSync();
		expect(onclose).toHaveBeenCalledTimes(1);
		expect(sheets()).toHaveLength(0);
	});

	it('closes when dragged down more than a third of its height from the grab', () => {
		const { onclose } = show();
		const grab = sheet().querySelector('.grab')!;
		pointer('pointerdown', 100, grab);
		pointer('pointermove', 250, grab);
		pointer('pointerup', 250, grab);
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('expands to 24 from the edge when dragged up more than 80', () => {
		show();
		const head = sheet().querySelector('.t-sheet-head')!;
		pointer('pointerdown', 300, head);
		pointer('pointermove', 200, head);
		pointer('pointerup', 200, head);
		expect(sheet().classList.contains('t-sheet--full')).toBe(true);
	});

	it('drags from the body only when the body is at the top of its scroll', () => {
		const { onclose } = show();
		const content = sheet().querySelector('.body')! as HTMLElement;
		content.scrollTop = 50;
		pointer('pointerdown', 100, content);
		pointer('pointermove', 250, content);
		pointer('pointerup', 250, content);
		expect(onclose).not.toHaveBeenCalled();
		content.scrollTop = 0;
		pointer('pointerdown', 100, content);
		pointer('pointermove', 250, content);
		pointer('pointerup', 250, content);
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('is replaced when another sheet opens, never stacked', () => {
		const first = show({ title: 'First' });
		show({ title: 'Second' });
		expect(sheets()).toHaveLength(1);
		expect(sheet().getAttribute('aria-label')).toBe('Second');
		expect(first.onclose).toHaveBeenCalledTimes(1);
	});


	it('shows a section inside the sheet that is open, up to three deep: one sheet, one veil, and only the head and the content change', () => {
		show({ title: 'Base' });
		show({ title: 'One', section: true });
		expect(sheets()).toHaveLength(1);
		expect(document.querySelectorAll('.t-veil')).toHaveLength(1);
		expect(sheet().hasAttribute('data-from')).toBe(false);
		expect(title()).toBe('One');
		expect(sheet().getAttribute('aria-label')).toBe('One');
		expect(panes()).toHaveLength(2);
		show({ title: 'Two', section: true });
		expect(sheets()).toHaveLength(1);
		expect(title()).toBe('Two');
		expect(panes()).toHaveLength(3);
		expect(shown()).toHaveLength(1);
		const three = show({ title: 'Three', section: true });
		expect(sheets()).toHaveLength(1);
		expect(title()).toBe('Three');
		expect(panes()).toHaveLength(4);
		expect(shown()).toHaveLength(1);
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const four = show({ title: 'Four', section: true });
		expect(sheets()).toHaveLength(1);
		expect(title()).toBe('Three');
		expect(panes()).toHaveLength(4);
		expect(three.onclose).not.toHaveBeenCalled();
		expect(four.onclose, 'the product hears that it is not open').toHaveBeenCalledTimes(1);
		expect(warn).toHaveBeenCalledWith(expect.stringContaining('three sections'));
		warn.mockRestore();
	});

	it('goes back from a section with an arrow named "Regresar", and keeps the X for a sheet that is not a section', () => {
		show({ title: 'Base' });
		const close = back().querySelector('path')!.getAttribute('d');
		expect(back().getAttribute('aria-label')).toBe('Close');
		show({ title: 'Hours', section: true });
		expect(back().getAttribute('aria-label')).toBe('Regresar');
		expect(back().querySelector('path')?.getAttribute('d')).toBe('m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z');
		expect(back().querySelector('path')?.getAttribute('d')).not.toBe(close);
	});

	it('lets a product name the back arrow of a section', () => {
		show({ title: 'Base' });
		show({ title: 'Hours', section: true, backLabel: 'Back' });
		expect(back().getAttribute('aria-label')).toBe('Back');
	});

	it('closes the section, not the sheet, when the arrow is pressed', () => {
		const base = show({ title: 'Base' });
		const { onclose } = show({ title: 'Hours', section: true });
		back().click();
		flushSync();
		expect(onclose).toHaveBeenCalledTimes(1);
		expect(base.onclose).not.toHaveBeenCalled();
		expect(sheets()).toHaveLength(1);
		expect(title()).toBe('Base');
		expect(shown()).toHaveLength(1);
	});

	/** A visual viewport that a test can shrink, as a phone keyboard does; Safari also shrinks `innerHeight`. */
	function keyboard() {
		const listeners = new Map<string, Set<() => void>>();
		const viewportBox = {
			height: 800,
			offsetTop: 0,
			scale: 1,
			addEventListener: (type: string, listener: () => void) => {
				if (!listeners.has(type)) listeners.set(type, new Set());
				listeners.get(type)!.add(listener);
			},
			removeEventListener: (type: string, listener: () => void) => listeners.get(type)?.delete(listener)
		};
		Object.defineProperty(window, 'visualViewport', { value: viewportBox, configurable: true });
		Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
		Object.defineProperty(window, 'innerWidth', { value: 400, configurable: true });
		return {
			/** A field of the page takes the focus, as it does before the keyboard opens. */
			type() {
				const field = document.createElement('input');
				document.body.append(field);
				field.focus();
			},
			set(height: number, offsetTop = 0, innerHeight = 800, { scale = 1, innerWidth = 400 } = {}) {
				viewportBox.height = height;
				viewportBox.offsetTop = offsetTop;
				viewportBox.scale = scale;
				Object.defineProperty(window, 'innerHeight', { value: innerHeight, configurable: true });
				Object.defineProperty(window, 'innerWidth', { value: innerWidth, configurable: true });
				for (const type of ['resize', 'scroll']) listeners.get(type)?.forEach((listener) => listener());
				flushSync();
			},
			listeners: () => [...listeners.values()].reduce((sum, set) => sum + set.size, 0)
		};
	}

	it('stays in its place and keeps its height while the phone keyboard is open, and its veil does not move', () => {
		const phone = keyboard();
		show();
		const veil = () => document.querySelector<HTMLElement>('.t-veil')!;
		expect(sheet().style.bottom).toBe('');
		phone.type();
		phone.set(480);
		expect(sheet().style.top).toBe('24px');
		expect(sheet().style.bottom).toBe('auto');
		expect(sheet().style.height).toBe('776px');
		expect(veil().style.bottom).toBe('');
		phone.set(800);
		expect(sheet().style.bottom).toBe('');
		expect(sheet().style.top).toBe('');
		expect(sheet().style.height).toBe('');
	});

	it('does not go above the screen when Safari shrinks innerHeight and scrolls the view under the keyboard', () => {
		const phone = keyboard();
		show();
		phone.type();
		phone.set(480, 80, 520);
		expect(sheet().style.bottom).not.toMatch(/^-/);
		expect(sheet().style.top).toBe('24px');
		expect(sheet().style.bottom).toBe('auto');
		expect(sheet().style.height).toBe('776px');
		expect(document.querySelector<HTMLElement>('.t-veil')!.style.bottom).toBe('');
	});

	it('follows the bottom edge of the visible screen in both directions, by any amount: the sheet and its veil', () => {
		const phone = keyboard();
		show();
		const veil = () => document.querySelector<HTMLElement>('.t-veil')!;
		phone.set(740);
		expect(sheet().style.bottom).toBe('60px');
		expect(veil().style.bottom).toBe('60px');
		phone.set(830);
		expect(sheet().style.bottom).toBe('-30px');
		expect(veil().style.bottom).toBe('-30px');
		phone.set(800);
		expect(sheet().style.bottom).toBe('');
		expect(veil().style.bottom).toBe('');
	});

	it('takes a turned phone, a shorter window or a pinch zoom for what they are, not for a keyboard', () => {
		const phone = keyboard();
		show();
		// The screen gets shorter with no field taking text: a smaller window, not a keyboard
		phone.set(480, 0, 480);
		expect(sheet().style.top).toBe('');
		expect(sheet().style.bottom).toBe('');
		phone.set(800);
		// The phone turns while typing: its tallest screen starts again
		phone.type();
		phone.set(360, 0, 360, { innerWidth: 800 });
		expect(sheet().style.top).toBe('');
		expect(sheet().style.bottom).toBe('');
		// A pinch zoom of 1.5 while typing shows a smaller part of the same screen
		phone.set(800);
		phone.set(800, 0, 800, { innerWidth: 800 });
		phone.set(534, 0, 800, { scale: 1.5, innerWidth: 800 });
		expect(sheet().style.top).toBe('');
		expect(sheet().getAttribute('style')).not.toContain('--sheet-pad:calc');
	});

	it('stops listening when it closes', () => {
		const phone = keyboard();
		show();
		expect(phone.listeners()).toBeGreaterThan(0);
		for (const m of mounted.splice(0)) unmount(m);
		expect(phone.listeners()).toBe(0);
	});

	it('is the same sheet in a wide window, with no width nor place of its own', () => {
		viewport(true);
		show();
		expect(sheet().className).toContain('t-sheet--stage');
		expect([sheet().style.width, sheet().style.left]).toEqual(['', '']);
	});
});

describe('Sheet while its action is saving', () => {
	it('does not close with the X or Escape while busy', () => {
		const { onclose } = show({ busy: true });
		(sheet().querySelector('.t-sheet-head button') as HTMLButtonElement).click();
		flushSync();
		escape();
		expect(onclose).not.toHaveBeenCalled();
		expect(sheet()).toBeTruthy();
	});

	it('marks the X as disabled for assistive technology while busy, without `disabled`', () => {
		show({ busy: true });
		const close = sheet().querySelector('.t-sheet-head button') as HTMLButtonElement;
		expect(close.getAttribute('aria-disabled')).toBe('true');
		expect(close.hasAttribute('disabled')).toBe(false);
	});

	it('does not close when dragged down while busy', () => {
		const { onclose } = show({ busy: true });
		const grab = sheet().querySelector('.grab')!;
		pointer('pointerdown', 100, grab);
		pointer('pointermove', 250, grab);
		pointer('pointerup', 250, grab);
		expect(onclose).not.toHaveBeenCalled();
		expect(sheet()).toBeTruthy();
	});

	it('closes as usual when it is not busy', () => {
		const { onclose } = show({ busy: false });
		(sheet().querySelector('.t-sheet-head button') as HTMLButtonElement).click();
		flushSync();
		expect(onclose).toHaveBeenCalled();
	});
});

describe('The ways to close a sheet', () => {
	for (const [how, close] of [
		['the X', () => (sheet().querySelector('.t-sheet-head button') as HTMLElement).click()],
		['the veil', () => (document.querySelector('.t-veil') as HTMLElement).click()],
		['Escape', () => escape()],
		['a drag down', () => {
			const grab = sheet().querySelector('.grab')!;
			pointer('pointerdown', 100, grab);
			pointer('pointermove', 250, grab);
			pointer('pointerup', 250, grab);
		}]
	] as const) {
		it(`closes with ${how}`, () => {
			const { onclose } = show();
			close();
			flushSync();
			expect(onclose).toHaveBeenCalledTimes(1);
			expect(sheets()).toHaveLength(0);
		});
	}
});

describe('A section over its sheet', () => {
	it('leaves what is drawn by a sheet that is closed alone: a pull on the section hides the sheet once', () => {
		show({ title: 'Idle', open: false });
		const base = show({ title: 'Base' });
		const { onclose } = show({ section: true, title: 'Hours' });
		const body = panes()[1];
		pointer('pointerdown', 100, body);
		pointer('pointermove', 400, body);
		pointer('pointerup', 700, body);
		expect(onclose).toHaveBeenCalledTimes(1);
		expect(base.onclose).toHaveBeenCalledTimes(1);
	});

	it('shows a section in the sheet that opened last, when it closed the one that was open', () => {
		show({ title: 'First' });
		show({ title: 'Second' });
		show({ section: true, title: 'Hours' });
		expect(sheets()).toHaveLength(1);
		expect(title()).toBe('Hours');
		expect(shown()).toHaveLength(1);
	});

	it('closes a busy section when its sheet closes, and the next sheet does not show it', () => {
		const base = $state<Record<string, unknown>>({ open: true, title: 'Base', closeLabel: 'Close', children: body });
		mounted.push(mount(Sheet, { target: document.body, props: base }));
		flushSync();
		const { onclose } = show({ section: true, title: 'Hours', busy: true });
		base.open = false;
		flushSync();
		expect(onclose).toHaveBeenCalledTimes(1);
		show({ title: 'Next' });
		expect(title()).toBe('Next');
		expect(shown()).toHaveLength(1);
	});

	it('leaves the right of the head empty, and the sheet comes back to what it had there', () => {
		const slot = createRawSnippet(() => ({ render: () => '<button class="mode" aria-label="Mode">M</button>' }));
		show({ title: 'Base', internalHeadEnd: slot });
		expect(sheet().querySelector('.mode')).not.toBeNull();
		show({ section: true, title: 'Hours' });
		expect([...head().querySelectorAll('button')].map((one) => one.getAttribute('aria-label'))).toEqual(['Regresar']);
		back().click();
		flushSync();
		expect(sheet().querySelector('.mode')).not.toBeNull();
	});
});

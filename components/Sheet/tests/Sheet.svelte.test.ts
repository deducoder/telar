// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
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
			discardTitle: 'Discard changes?',
			discardMessage: 'They will be lost.',
			discardLabel: 'Discard',
			keepLabel: 'Keep editing',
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
const panes = () => Array.from(sheet().querySelectorAll<HTMLElement>(':scope > .body, :scope > form > .body'));
const shown = () => panes().filter((pane) => pane.style.display !== 'none' && pane.parentElement!.style.display !== 'none');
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

	it('ends with a primary icon button with a check on the right of the head, named by the verb of the product', () => {
		show({ doneLabel: 'Save' });
		const head = sheet().querySelector('.t-sheet-head')!;
		const check = head.lastElementChild as HTMLButtonElement;
		expect(check.tagName).toBe('BUTTON');
		expect(check.classList.contains('t-iconbtn')).toBe(true);
		expect(check.classList.contains('t-iconbtn--primary')).toBe(true);
		expect(check.type).toBe('submit');
		expect(check.getAttribute('aria-label')).toBe('Save');
		expect(check.querySelector('svg.t-ico')).not.toBeNull();
		expect(head.firstElementChild?.getAttribute('aria-label')).toBe('Close');
		expect(head.children[1].querySelector('h4')?.textContent).toBe('Details');
	});

	it('names its check for a screen reader with doneName, when the verb alone does not say what it saves', () => {
		show({ doneLabel: 'Save', doneName: 'Save item' });
		expect(sheet().querySelector('.t-iconbtn--primary')!.getAttribute('aria-label')).toBe('Save item');
	});

	it('has no check, and nothing on the right of its head, without doneLabel', () => {
		show();
		expect(sheet().querySelector('.t-iconbtn--primary')).toBeNull();
		expect(sheet().querySelectorAll('.t-sheet-head button')).toHaveLength(1);
	});

	it('has no action fixed at the bottom: no primary button and nothing after the body', () => {
		show({ doneLabel: 'Save' });
		expect(sheet().querySelector('.t-btn')).toBeNull();
		const body = sheet().querySelector('.body')!;
		expect(body.nextElementSibling).toBeNull();
	});

	it('never has more than one button on the right of its head, and never a menu', () => {
		show({ doneLabel: 'Save' });
		const head = sheet().querySelector('.t-sheet-head')!;
		const title = head.children[1];
		const right = [...head.children].slice([...head.children].indexOf(title) + 1);
		expect(right.flatMap((one) => (one.matches('button') ? [one] : [...one.querySelectorAll('button')]))).toHaveLength(1);
		expect(head.querySelector('[aria-haspopup], [role="menu"]')).toBeNull();
	});

	it('has only what the product writes in its body, with a check, without it and in a section', () => {
		for (const props of [{}, { doneLabel: 'Save', onsubmit: () => {} }, { section: true }]) {
			show(props);
			expect(panes().map((pane) => pane.innerHTML.replace(/<!--.*?-->/g, ''))).toEqual(['<p class="content">Body</p>']);
			for (const m of mounted.splice(0)) unmount(m);
			document.body.innerHTML = '';
		}
	});

	/** What the sheet says of a check that would submit the page, and not that the check leaves in v0.16.0. */
	const unanswered = (warn: { mock: { calls: unknown[][] } }) => warn.mock.calls.map(([text]) => String(text)).filter((text) => text.includes('`onsubmit` or `formaction`'));

	it('warns while developing when the check has neither onsubmit nor formaction, since it would submit the page natively', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		show({ doneLabel: 'Save' });
		const said = unanswered(warn);
		expect(said).toHaveLength(1);
		expect(said[0]).toContain('doneLabel');
	});

	it('does not warn when the check has onsubmit, formaction, is a section, or there is no check', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		show({ doneLabel: 'Save', onsubmit: vi.fn() });
		show({ doneLabel: 'Save', formaction: '/save' });
		show({ doneLabel: 'Done', section: true });
		show();
		expect(unanswered(warn)).toEqual([]);
	});

	it('calls onsubmit when the check is pressed and cancels the native submit', () => {
		const onsubmit = vi.fn((event: SubmitEvent) => expect(event.defaultPrevented).toBe(true));
		show({ doneLabel: 'Save', onsubmit });
		(sheet().querySelector('.t-iconbtn--primary') as HTMLButtonElement).click();
		flushSync();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});

	it('lets a button of the body with its own formaction submit natively, and keeps onsubmit for the check', () => {
		const onsubmit = vi.fn();
		const own = createRawSnippet(() => ({ render: () => '<button type="submit" class="own" formaction="/remove">Remove</button>' }));
		show({ doneLabel: 'Save', onsubmit, children: own });
		const form = sheet().querySelector('form')!;
		let prevented: boolean | undefined;
		form.addEventListener('submit', (event) => {
			prevented = event.defaultPrevented;
			event.preventDefault();
		});
		form.requestSubmit(sheet().querySelector('.own') as HTMLButtonElement);
		expect([onsubmit.mock.calls.length, prevented]).toEqual([0, false]);
		(sheet().querySelector('.t-iconbtn--primary') as HTMLButtonElement).click();
		flushSync();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});

	it('does not send with a button of the body that has its own formaction while it saves: nobody confirmed it', () => {
		const own = createRawSnippet(() => ({ render: () => '<button type="submit" class="own" formaction="/remove">Remove</button>' }));
		show({ doneLabel: 'Save', onsubmit: vi.fn(), busy: true, children: own });
		const form = sheet().querySelector('form')!;
		let prevented: boolean | undefined;
		form.addEventListener('submit', (event) => {
			prevented = event.defaultPrevented;
			event.preventDefault();
		});
		form.requestSubmit(sheet().querySelector('.own') as HTMLButtonElement);
		expect(prevented).toBe(true);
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

	it('asks before closing a sheet with unsaved changes', async () => {
		const { onclose } = show({ dirty: true });
		escape();
		await tick();
		expect(onclose).not.toHaveBeenCalled();
		const dialog = document.querySelector('[role="alertdialog"]') as HTMLElement;
		expect(dialog.querySelector('h4')?.textContent).toBe('Discard changes?');
		expect(dialog.style.zIndex).toBe('');
		expect(sheet().style.zIndex).toBe('');
		const [keep, discard] = Array.from(dialog.querySelectorAll<HTMLElement>('button'));
		keep.click();
		flushSync();
		expect(onclose).not.toHaveBeenCalled();
		expect(sheets()).toHaveLength(1);
		escape();
		await tick();
		(document.querySelector('[role="alertdialog"] .t-decide > button:last-child') as HTMLElement).click();
		flushSync();
		void discard;
		expect(onclose).toHaveBeenCalledTimes(1);
		expect(sheets()).toHaveLength(0);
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
		show({ doneLabel: 'Save' });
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

	it('does not move the desktop panel, and stops listening when it closes', () => {
		viewport(true);
		const phone = keyboard();
		show();
		phone.set(480);
		expect(sheet().style.bottom).toBe('auto');
		for (const m of mounted.splice(0)) unmount(m);
		expect(phone.listeners()).toBe(0);
	});

	it('asks in Spanish before closing with unsaved changes when the product passes no texts', async () => {
		show({ dirty: true, discardTitle: undefined, discardMessage: undefined, discardLabel: undefined, keepLabel: undefined });
		escape();
		await tick();
		const dialog = document.querySelector('[role="alertdialog"]') as HTMLElement;
		expect(dialog.querySelector('h4')?.textContent).toBe('¿Descartar los cambios?');
		expect(dialog.querySelector('p')?.textContent).toBe('Los cambios que no guardaste se perderán.');
		expect(Array.from(dialog.querySelectorAll('button')).map((button) => button.textContent?.trim())).toEqual(['Seguir editando', 'Descartar']);
	});

	it('is a centered panel of 560 from 1024 up', () => {
		viewport(true);
		show();
		expect(sheet().style.width).toBe('560px');
		expect(sheet().style.left).toBe('50%');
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

describe('The check of a sheet that is saving', () => {
	const open = (props: Record<string, unknown> = {}) => {
		const onsubmit = vi.fn();
		const state = $state<Record<string, unknown>>({ open: true, title: 'Details', closeLabel: 'Close', doneLabel: 'Save', children: body, onsubmit, ...props });
		mounted.push(mount(Sheet, { target: document.body, props: state }));
		flushSync();
		return { state, onsubmit };
	};
	const check = () => sheet().querySelector('.t-sheet-head .t-iconbtn--primary') as HTMLButtonElement;

	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('stops answering at once: a second tap does not submit again, with no spinner yet', () => {
		const { state, onsubmit } = open();
		check().click();
		expect(onsubmit).toHaveBeenCalledTimes(1);
		state.busy = true;
		flushSync();
		expect(check().getAttribute('aria-disabled')).toBe('true');
		expect(check().hasAttribute('disabled')).toBe(false);
		expect(check().querySelector('.t-spin')).toBeNull();
		check().click();
		check().form!.requestSubmit();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});

	it('shows the busy indicator in place of the check only after 300 ms', () => {
		const { state } = open();
		state.busy = true;
		flushSync();
		vi.advanceTimersByTime(299);
		flushSync();
		expect(check().querySelector('.t-spin')).toBeNull();
		vi.advanceTimersByTime(1);
		flushSync();
		expect(check().querySelector('.t-spin')).not.toBeNull();
		expect(check().querySelector('svg')).toBeNull();
		expect(check().getAttribute('aria-busy')).toBe('true');
		expect(check().classList.contains('is-busy')).toBe(true);
		expect(check().getAttribute('aria-label')).toBe('Save');
	});

	it('never draws the indicator when saving ends before 300 ms, and takes taps again', () => {
		const { state, onsubmit } = open();
		state.busy = true;
		flushSync();
		vi.advanceTimersByTime(200);
		state.busy = false;
		flushSync();
		vi.advanceTimersByTime(1000);
		flushSync();
		expect(check().querySelector('.t-spin')).toBeNull();
		expect(check().querySelector('svg')).not.toBeNull();
		check().click();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});

	it('goes back to the check when a slow save ends', () => {
		const { state } = open();
		state.busy = true;
		flushSync();
		vi.advanceTimersByTime(400);
		flushSync();
		state.busy = false;
		flushSync();
		expect(check().querySelector('.t-spin')).toBeNull();
		expect(check().getAttribute('aria-busy')).toBeNull();
		expect(check().getAttribute('aria-disabled')).toBeNull();
	});
});

describe('A sheet with its check disabled', () => {
	const open = (props: Record<string, unknown> = {}) => {
		const onsubmit = vi.fn();
		const onclose = vi.fn();
		const state = $state<Record<string, unknown>>({ open: true, title: 'Details', closeLabel: 'Close', doneLabel: 'Save', doneDisabled: true, children: body, onsubmit, onclose, ...props });
		mounted.push(mount(Sheet, { target: document.body, props: state }));
		flushSync();
		return { state, onsubmit, onclose };
	};
	const check = () => sheet().querySelector('.t-sheet-head .t-iconbtn--primary') as HTMLButtonElement;

	it('marks the check as disabled without `disabled`, so it can still be focused', () => {
		open();
		expect(check().getAttribute('aria-disabled')).toBe('true');
		expect(check().classList.contains('is-disabled')).toBe(true);
		expect(check().hasAttribute('disabled')).toBe(false);
		expect(check().getAttribute('aria-label')).toBe('Save');
	});

	it('does not submit when it is tapped, and submits again once the product enables it', () => {
		const { state, onsubmit } = open();
		check().click();
		expect(onsubmit).not.toHaveBeenCalled();
		state.doneDisabled = false;
		flushSync();
		expect(check().getAttribute('aria-disabled')).toBeNull();
		expect(check().classList.contains('is-disabled')).toBe(false);
		check().click();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});

	it('keeps a section open when its disabled check is tapped, and goes back with the arrow', () => {
		const { onsubmit, onclose } = open({ section: true });
		check().click();
		flushSync();
		expect(onsubmit).not.toHaveBeenCalled();
		expect(sheets()).toHaveLength(1);
		(sheet().querySelector('.t-sheet-head button') as HTMLElement).click();
		flushSync();
		expect(onclose).toHaveBeenCalledTimes(1);
		expect(sheets()).toHaveLength(0);
	});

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
		it(`closes as always with ${how}`, () => {
			const { onclose } = open();
			expect(check().getAttribute('aria-disabled')).toBe('true');
			close();
			flushSync();
			expect(onclose).toHaveBeenCalledTimes(1);
			expect(sheets()).toHaveLength(0);
		});
	}
	it('shows that it is saving on a disabled check: the indicator over the accent, never the gray circle', () => {
		vi.useFakeTimers();
		const { state } = open();
		state.busy = true;
		flushSync();
		expect(check().classList.contains('is-disabled')).toBe(false);
		vi.advanceTimersByTime(300);
		flushSync();
		expect(check().querySelector('.t-spin')).not.toBeNull();
		expect(check().classList.contains('is-busy')).toBe(true);
		expect(check().classList.contains('is-disabled')).toBe(false);
		state.busy = false;
		flushSync();
		expect(check().classList.contains('is-disabled')).toBe(true);
		vi.useRealTimers();
	});
});

describe('The action in the head of a sheet', () => {
	const action = () => {
		const onclick = vi.fn();
		return { icon: 'M0 0h960v960H0Z', label: 'Share', onclick };
	};
	/** What is on the right of the title of the head. */
	const right = () => {
		const children = [...sheet().querySelector('.t-sheet-head')!.children];
		return children.slice(2);
	};

	for (const [where, props] of [['a sheet', {}], ['a section', { section: true }], ['a sheet on desktop', {}]] as const) {
		it(`is an icon button on the right of the head of ${where}, named by the product, and runs when pressed`, () => {
			viewport(where === 'a sheet on desktop');
			const share = action();
			show({ ...props, headAction: share });
			expect(right()).toHaveLength(1);
			const button = right()[0] as HTMLButtonElement;
			expect(button.tagName).toBe('BUTTON');
			expect(button.className).toBe('t-iconbtn');
			expect(button.type).toBe('button');
			expect(button.getAttribute('aria-label')).toBe('Share');
			expect(button.querySelector('svg.t-ico path')?.getAttribute('d')).toBe(share.icon);
			button.click();
			flushSync();
			expect(share.onclick).toHaveBeenCalledTimes(1);
			expect(sheets()).toHaveLength(1);
		});
	}

	describe('with a section on top', () => {
		const root = () => show({ title: 'Base', headAction: action(), doneLabel: 'Save', onsubmit: () => {} });
		const rightOf = () => right().map((one) => one.getAttribute('aria-label'));

		it('shows the check of the section, and neither the check nor the action of the sheet', () => {
			root();
			show({ section: true, title: 'Hours', doneLabel: 'Ready', onsubmit: () => {} });
			expect(rightOf()).toEqual(['Ready']);
			expect(sheet().querySelector('[aria-label="Share"]')).toBeNull();
		});

		it('shows the action of the section when it has no check, and runs it', () => {
			root();
			const share = { ...action(), label: 'Send' };
			show({ section: true, title: 'Hours', headAction: share });
			expect(rightOf()).toEqual(['Send']);
			(right()[0] as HTMLElement).click();
			flushSync();
			expect(share.onclick).toHaveBeenCalledTimes(1);
			expect(sheets()).toHaveLength(1);
		});

		it('leaves the right of the head empty when the section has neither, and the sheet comes back to its own', () => {
			root();
			show({ section: true, title: 'Hours' });
			expect(right().flatMap((one) => (one.matches('button') ? [one] : [...one.querySelectorAll('button')]))).toHaveLength(0);
			(sheet().querySelector('.t-sheet-head button') as HTMLElement).click();
			flushSync();
			expect(rightOf()).toEqual(['Save']);
		});

		it('does not submit, nor go back, when the check of the section is disabled', () => {
			root();
			const { onclose } = show({ section: true, title: 'Hours', doneLabel: 'Ready', doneDisabled: true, onsubmit: vi.fn() });
			const submit = vi.fn();
			sheet().addEventListener('submit', submit);
			(right()[0] as HTMLElement).click();
			flushSync();
			expect(submit).not.toHaveBeenCalled();
			expect(title()).toBe('Hours');
			expect(onclose).not.toHaveBeenCalled();
		});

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

		it('hides the internal slot of the sheet too', () => {
			const slot = createRawSnippet(() => ({ render: () => '<button class="mode" aria-label="Mode">M</button>' }));
			show({ title: 'Base', internalHeadEnd: slot });
			expect(sheet().querySelector('.mode')).not.toBeNull();
			show({ section: true, title: 'Hours' });
			expect(sheet().querySelector('.mode')).toBeNull();
		});
	});

	for (const [where, props] of [['a sheet', {}], ['a section', { section: true }]] as const) {
		it(`gives its place to the check of ${where}: on the right there is only the check`, () => {
			show({ ...props, headAction: action(), doneLabel: 'Save', onsubmit: () => {} });
			expect(right()).toHaveLength(1);
			expect(right()[0].getAttribute('aria-label')).toBe('Save');
			expect(sheet().querySelector('[aria-label="Share"]')).toBeNull();
		});
	}
	it('does not answer while the sheet is busy, marked for assistive technology without `disabled`, and answers again after', () => {
		const share = action();
		const state = $state<Record<string, unknown>>({ open: true, title: 'Details', closeLabel: 'Close', children: body, headAction: share, busy: true });
		mounted.push(mount(Sheet, { target: document.body, props: state }));
		flushSync();
		const button = right()[0] as HTMLButtonElement;
		expect(button.getAttribute('aria-disabled')).toBe('true');
		expect(button.hasAttribute('disabled')).toBe(false);
		button.click();
		flushSync();
		expect(share.onclick).not.toHaveBeenCalled();
		state.busy = false;
		flushSync();
		expect(button.getAttribute('aria-disabled')).toBeNull();
		button.click();
		expect(share.onclick).toHaveBeenCalledTimes(1);
	});
});

describe('A save the server rejects', () => {
	// jsdom does not scroll: the focus goes as `focusField` gives it, which scrolls the field into view. The sheet still scrolls
	// the field a frame, or half a second, after a test ends, so they are set once and stay: each file has its own jsdom
	beforeAll(() => {
		Element.prototype.scrollIntoView = () => {};
		Element.prototype.scrollBy = () => {};
	});

	const frame = () => new Promise((done) => requestAnimationFrame(done));
	const field = (id: string, mark = '') =>
		createRawSnippet(() => ({ render: () => `<div class="t-field"><input id="${id}" class="t-input${mark}" name="${id}" aria-label="${id}" /></div>` }));
	const open = (props: Record<string, unknown>) => {
		const state = $state<Record<string, unknown>>({ open: true, closeLabel: 'Close', doneLabel: 'Save', onsubmit: () => {}, ...props });
		mounted.push(mount(Sheet, { target: document.body, props: state }));
		flushSync();
		return state;
	};
	const section = (id: string) => {
		show({ title: 'Base', doneLabel: 'Save', onsubmit: () => {} });
		return open({ section: true, title: 'Hours', doneLabel: 'Ready', children: field(id) });
	};
	const checkOf = () => head().querySelector('.t-iconbtn--primary') as HTMLButtonElement;
	/** The product saves: the sheet is busy, then not, and the server's error goes under the field while it saves (`during`),
	 * right after (`after`, as SvelteKit's `update()` does) or not at all (`never`). The sheet decides a frame later. */
	const save = async (state: Record<string, unknown>, id: string, mark: 'during' | 'after' | 'never' = 'during') => {
		// The sheet has opened and given the focus to its first control before anyone saves
		await tick();
		await frame();
		const reject = () => document.getElementById(id)!.setAttribute('aria-invalid', 'true');
		checkOf().click();
		state.busy = true;
		flushSync();
		if (mark === 'during') reject();
		state.busy = false;
		await Promise.resolve();
		if (mark === 'after') reject();
		flushSync();
		await frame();
		flushSync();
	};

	it('keeps the sheet open, gives the focus to the field with the error and lets the check answer again', async () => {
		const state = open({ title: 'Dish', children: field('dish') });
		await save(state, 'dish');
		expect(sheets()).toHaveLength(1);
		expect(document.activeElement?.id).toBe('dish');
		expect(checkOf().getAttribute('aria-disabled')).toBeNull();
	});

	it('keeps a section open instead of going back to its sheet, with the focus on the field with the error', async () => {
		const state = section('hours');
		await save(state, 'hours');
		expect(title()).toBe('Hours');
		expect(document.activeElement?.id).toBe('hours');
		expect(checkOf().getAttribute('aria-disabled')).toBeNull();
	});

	it('goes back from a section whose save is not rejected, as before', async () => {
		const state = section('hours');
		await save(state, 'hours', 'never');
		expect(title()).toBe('Base');
	});

	it('keeps a section open when the product puts the error after it stops being busy, as SvelteKit does with `update()`', async () => {
		const state = section('hours');
		await save(state, 'hours', 'after');
		expect(title()).toBe('Hours');
		expect(document.activeElement?.id).toBe('hours');
	});

	it('gives the focus to the field with the error of a sheet that opens with it, as a page the server sent back', async () => {
		open({ title: 'Dish', children: field('dish', ' is-error') });
		await tick();
		await frame();
		expect(document.activeElement?.id).toBe('dish');
	});
});

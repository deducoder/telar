// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Notice from '../Notice.svelte';
import { STATUS_SYMBOLS, symbolMarkup } from '../../shared/status';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown>) {
	mounted = mount(Notice, { target: document.body, props: props as never });
	flushSync();
	return document.querySelector<HTMLElement>('.t-notice')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Notice with no action', () => {
	it('says its title and its text, as a status, and as an alert when it is an error', () => {
		const notice = show({ tone: 'info', title: 'Solicitud en revisión', text: 'Te avisamos cuando esté lista.' });
		expect(notice.tagName).toBe('DIV');
		expect(notice.className).toBe('t-notice t-notice--info');
		expect(notice.getAttribute('role')).toBe('status');
		expect(notice.querySelector('b')!.textContent).toBe('Solicitud en revisión');
		expect(notice.textContent).toContain('Te avisamos cuando esté lista.');
		expect(notice.querySelector('.chev')).toBeNull();
		unmount(mounted!);
		mounted = undefined;
		expect(show({ tone: 'danger', title: 'No se pudo guardar' }).getAttribute('role')).toBe('alert');
	});

	for (const [tone, status] of [['success', 'done'], ['warning', 'attention'], ['danger', 'failed']] as const) {
		it(`${tone} carries the symbol of the badge of ${status}`, () => {
			const notice = show({ tone, title: 'Texto' });
			expect(notice.querySelector('svg.t-ico')!.innerHTML).toContain(STATUS_SYMBOLS[status].shapes[0].d);
		});
	}
});

describe('the tones of a Notice', () => {
	for (const [tone, status, role] of [['success', 'done', 'status'], ['danger', 'failed', 'alert']] as const) {
		it(`${tone} is painted in its tone with the symbol of ${status}, as ${role === 'alert' ? 'an alert' : 'a status'}`, () => {
			const notice = show({ tone, title: 'Texto' });
			expect(notice.className).toBe(`t-notice t-notice--${tone}`);
			expect(notice.getAttribute('role')).toBe(role);
			expect(notice.querySelector('svg.t-ico path')!.getAttribute('d')).toBe(STATUS_SYMBOLS[status].shapes[0].d);
		});
	}
});

describe('Notice that asks for attention', () => {
	it('carries a circle with an exclamation mark, not a triangle', () => {
		expect(show({ tone: 'warning', title: 'Texto' }).querySelector('svg.t-ico path')!.getAttribute('d')).toMatch(/^M508\.5-291\.5.*ZM440-440h80v-240h-80v240Z/);
	});
});

describe('Notice with an action', () => {
	it('is a link that goes to its page, with the arrow at the end, when the action is a link', () => {
		const notice = show({ tone: 'info', title: 'Hay una versión nueva', text: 'Toca para actualizar.', href: '/actualizar' });
		expect(notice.tagName).toBe('A');
		expect(notice.getAttribute('href')).toBe('/actualizar');
		expect(notice.classList.contains('t-notice--action')).toBe(true);
		expect(notice.getAttribute('role')).toBeNull();
		expect(notice.querySelector('.chev svg')).not.toBeNull();
	});

	it('keeps a link that asks for nothing as it was: it opens where it is and its tap is not held', () => {
		const notice = show({ tone: 'info', title: 'Ver el cambio', href: '#cambio' });
		const click = new MouseEvent('click', { bubbles: true, cancelable: true });
		notice.dispatchEvent(click);
		expect([notice.hasAttribute('target'), notice.hasAttribute('rel'), click.defaultPrevented]).toEqual([false, false, false]);
	});

	it('tells the product that its link was used, and lets it go its way', () => {
		const onactivate = vi.fn();
		const notice = show({ tone: 'info', title: 'Ver el cambio', href: '#cambio', onactivate });
		const click = new MouseEvent('click', { bubbles: true, cancelable: true });
		notice.dispatchEvent(click);
		expect(notice.tagName).toBe('A');
		expect(onactivate).toHaveBeenCalledTimes(1);
		expect(click.defaultPrevented).toBe(false);
	});

	it('is a button that does it in the page when the action is not a link', () => {
		const onactivate = vi.fn();
		const notice = show({ tone: 'info', title: 'Activa las notificaciones', onactivate });
		expect(notice.tagName).toBe('BUTTON');
		expect(notice.getAttribute('type')).toBe('button');
		expect(notice.className).toBe('t-notice t-notice--info t-notice--action');
		expect(notice.querySelector('.chev svg')).not.toBeNull();
		notice.click();
		expect(onactivate).toHaveBeenCalledTimes(1);
	});

	it('cannot be used while it is disabled', () => {
		const onactivate = vi.fn();
		const disabled = show({ tone: 'info', title: 'Activa las notificaciones', onactivate, disabled: true });
		expect(disabled.hasAttribute('disabled')).toBe(true);
		expect(disabled.getAttribute('aria-busy')).toBeNull();
		disabled.click();
		expect(onactivate).not.toHaveBeenCalled();
	});

	it('has nothing around its symbol nor its text when it cannot wait', () => {
		const inside = (props: Record<string, unknown>) => {
			const html = show({ tone: 'info', title: 'Activa los avisos', text: 'Toca para recibirlos.', ...props }).innerHTML.replace(/<!--.*?-->/g, '');
			unmount(mounted!);
			mounted = undefined;
			return html;
		};
		const link = inside({ href: '#avisos' });
		expect(link).toMatch(/^<svg [^>]*class="t-ico"[^>]*>.*?<\/svg> <span><b>Activa los avisos<\/b>Toca para recibirlos\.<\/span> <span class="chev">/);
		expect(inside({ onactivate: () => {} })).toBe(link);
		expect(inside({ href: '#avisos', busy: true, busyLabel: 'Activando…' })).toBe(link);
		expect(link.startsWith(inside({ busy: true, busyLabel: 'Activando…' }).trim())).toBe(true);
	});
});

describe('Notice that waits', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	const onactivate = vi.fn();
	function start(props: Record<string, unknown> = {}) {
		const state = $state<Record<string, unknown>>({ tone: 'info', title: 'Activa los avisos', text: 'Toca para recibirlos.', busy: true, busyLabel: 'Activando…', onactivate, ...props });
		onactivate.mockClear();
		show(state);
		return state;
	}
	const notice = () => document.querySelector<HTMLButtonElement>('.t-notice')!;
	const wait = (ms: number) => {
		vi.advanceTimersByTime(ms);
		flushSync();
	};
	/** What it says, without what is out of sight. */
	const said = () => {
		const copy = notice().cloneNode(true) as HTMLElement;
		for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
		return copy.textContent!.trim();
	};
	/** Which of its two symbols is seen. */
	const symbol = () => (notice().querySelector('.t-ico--running:not(.is-out)') ? 'running' : 'its own');

	it('turns its symbol and says what it waits for after 300 ms, under the title it had', () => {
		start();
		expect([said(), symbol()]).toEqual(['Activa los avisosToca para recibirlos.', 'its own']);
		wait(299);
		expect([said(), symbol(), notice().classList.contains('is-busy'), notice().hasAttribute('aria-busy')]).toEqual(['Activa los avisosToca para recibirlos.', 'its own', false, false]);
		wait(1);
		expect([said(), symbol(), notice().classList.contains('is-busy'), notice().getAttribute('aria-busy')]).toEqual(['Activa los avisosActivando…', 'running', true, 'true']);
		expect(notice().querySelector('.t-ico--running')!.innerHTML).toBe(symbolMarkup('running'));
	});

	it('keeps its text and only turns its symbol without a `busyLabel`', () => {
		start({ busyLabel: undefined });
		wait(300);
		expect([said(), symbol()]).toEqual(['Activa los avisosToca para recibirlos.', 'running']);
	});

	it('goes back to its text and its symbol when the wait ends', () => {
		const state = start();
		wait(300);
		state.busy = false;
		flushSync();
		expect([said(), symbol(), notice().hasAttribute('aria-busy'), notice().hasAttribute('aria-disabled')]).toEqual(['Activa los avisosToca para recibirlos.', 'its own', false, false]);
		notice().click();
		expect(onactivate).toHaveBeenCalledTimes(1);
	});

	it('never shows a wait that ends before 300 ms', () => {
		const state = start();
		wait(200);
		state.busy = false;
		flushSync();
		wait(500);
		expect([said(), symbol(), notice().classList.contains('is-busy')]).toEqual(['Activa los avisosToca para recibirlos.', 'its own', false]);
	});

	it('does nothing when it is touched, from the first instant, and is never `disabled`, which would drop the focus', () => {
		start();
		notice().focus();
		for (const ms of [0, 300]) {
			wait(ms);
			notice().click();
			expect([notice().getAttribute('aria-disabled'), notice().disabled, document.activeElement === notice()]).toEqual(['true', false, true]);
		}
		expect(onactivate).not.toHaveBeenCalled();
	});

	it('keeps the room of `busyLabel` from the start without writing it', () => {
		start({ busy: false });
		expect(notice().textContent).not.toContain('Activando…');
		expect(notice().querySelector('[data-word="Activando…"]')!.getAttribute('aria-hidden')).toBe('true');
	});

	it('waits the same with its children, which stay as the product put them', () => {
		const children = createRawSnippet(() => ({ render: () => '<span id="own">Toca para <em>recibirlos</em>.</span>' }));
		const state = start({ busy: false, text: undefined, children });
		const own = document.querySelector('#own');
		state.busy = true;
		flushSync();
		wait(300);
		expect(said()).toBe('Activa los avisosActivando…');
		state.busy = false;
		flushSync();
		expect(document.querySelector('#own')).toBe(own);
		expect(said()).toBe('Activa los avisosToca para recibirlos.');
	});

	it('is only off when it is disabled and busy', () => {
		const state = start({ disabled: true });
		wait(300);
		const look = () => [said(), symbol(), notice().disabled, notice().classList.contains('is-busy'), notice().hasAttribute('aria-busy'), notice().hasAttribute('aria-disabled')];
		const off = ['Activa los avisosToca para recibirlos.', 'its own', true, false, false, false];
		expect(look()).toEqual(off);
		state.disabled = false;
		flushSync();
		wait(300);
		expect(said()).toBe('Activa los avisosActivando…');
		state.disabled = true;
		flushSync();
		expect(look()).toEqual(off);
	});
});

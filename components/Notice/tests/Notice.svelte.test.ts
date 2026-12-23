// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Notice from '../Notice.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import { STATUS_SYMBOLS } from '../../shared/status';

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
		expect(show({ tone: 'error', title: 'No se pudo guardar' }).getAttribute('role')).toBe('alert');
	});

	for (const [tone, status] of [['ok', 'done'], ['warning', 'attention'], ['error', 'failed']] as const) {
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

describe('the tones a Notice had before, deprecated', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	const again = (props: Record<string, unknown>) => {
		if (mounted) unmount(mounted);
		return show(props);
	};
	beforeEach(() => {
		forgetDeprecations();
		warn.mockClear();
	});
	afterEach(() => {
		mode.development = true;
	});

	for (const [tone, now] of [['ok', 'success'], ['error', 'danger']] as const) {
		it(`${tone} looks as before and warns once in development that ${now} replaces it and when it is removed`, () => {
			expect(show({ tone, title: 'Texto' }).className).toBe(`t-notice t-notice--${tone}`);
			again({ tone, title: 'Texto' });
			expect(warn.mock.calls).toEqual([[`Notice: \`tone.${tone}\` is deprecated, use \`tone.${now}\`; it is removed in v0.16.0.`]]);
		});
	}

	it('does not warn in production, nor with the names of today', () => {
		for (const tone of ['info', 'success', 'warning', 'danger']) again({ tone, title: 'Texto' });
		mode.development = false;
		for (const tone of ['ok', 'error']) again({ tone, title: 'Texto' });
		expect(warn).not.toHaveBeenCalled();
	});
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

	it('cannot be used while it is busy or disabled: busy keeps the focus where it was and says so to a screen reader', () => {
		const onactivate = vi.fn();
		const waiting = show({ tone: 'info', title: 'Activa las notificaciones', onactivate, busy: true });
		expect(waiting.hasAttribute('disabled'), 'a disabled button would drop the focus').toBe(false);
		expect(waiting.getAttribute('aria-disabled')).toBe('true');
		expect(waiting.getAttribute('aria-busy')).toBe('true');
		waiting.click();
		unmount(mounted!);
		mounted = undefined;
		const disabled = show({ tone: 'info', title: 'Activa las notificaciones', onactivate, disabled: true });
		expect(disabled.hasAttribute('disabled')).toBe(true);
		expect(disabled.getAttribute('aria-busy')).toBeNull();
		disabled.click();
		expect(onactivate).not.toHaveBeenCalled();
	});
});

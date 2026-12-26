// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Toast from '../Toast.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';

type Message = { id: number; tone: 'success' | 'info' | 'warning' | 'danger' | 'ok' | 'error'; text: string };

let mounted: Record<string, unknown> | undefined;

function viewport(wide: boolean) {
	window.matchMedia = ((query: string) => ({
		matches: wide && query.includes('min-width: 1024px'),
		media: query,
		addEventListener() {},
		removeEventListener() {}
	})) as unknown as typeof window.matchMedia;
}

function show(toast: Message | null, ondismiss = vi.fn()) {
	const props = $state({ toast, ondismiss });
	mounted = mount(Toast, { target: document.body, props });
	flushSync();
	return {
		ondismiss,
		set(next: Message | null) {
			props.toast = next;
			flushSync();
		}
	};
}

const toast = () => document.querySelector('.t-toast') as HTMLElement | null;
const ok: Message = { id: 1, tone: 'ok', text: 'Saved' };

beforeEach(() => {
	viewport(false);
	HTMLElement.prototype.animate = (() => ({
		cancel() {},
		finished: Promise.resolve(),
		onfinish: null,
		currentTime: 0,
		play() {},
		pause() {}
	})) as unknown as typeof HTMLElement.prototype.animate;
	vi.useFakeTimers();
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
});

describe('Toast', () => {
	it('renders nothing without a message', () => {
		show(null);
		expect(toast()).toBeNull();
	});

	it('is a status for success and information, and an alert for an error', () => {
		const view = show(ok);
		expect(toast()?.getAttribute('role')).toBe('status');
		expect(toast()?.classList.contains('t-notice--ok')).toBe(true);
		expect(toast()?.querySelector('span')?.textContent).toBe('Saved');
		view.set({ id: 2, tone: 'info', text: 'Syncing' });
		expect(toast()?.getAttribute('role')).toBe('status');
		view.set({ id: 3, tone: 'error', text: 'Failed' });
		expect(toast()?.getAttribute('role')).toBe('alert');
		expect(toast()?.classList.contains('t-notice--error')).toBe(true);
	});

	it('goes away by itself after 4 s', () => {
		const { ondismiss } = show(ok);
		vi.advanceTimersByTime(3999);
		expect(ondismiss).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(ondismiss).toHaveBeenCalledWith(1);
	});

	it('only confirms: it has no button and lasts 4 s whatever it says', () => {
		const view = show(null);
		for (const [id, tone] of [[1, 'ok'], [2, 'info'], [3, 'error']] as const) {
			view.set({ id, tone, text: 'Algo pasó' });
			expect(toast()!.querySelectorAll('button, a, [tabindex]')).toHaveLength(0);
			vi.advanceTimersByTime(3999);
			expect(view.ondismiss).not.toHaveBeenCalledWith(id);
			vi.advanceTimersByTime(1);
			expect(view.ondismiss).toHaveBeenCalledWith(id);
		}
	});

	it('pauses its time while the pointer is on it', () => {
		const { ondismiss } = show(ok);
		vi.advanceTimersByTime(3000);
		toast()!.dispatchEvent(new MouseEvent('pointerenter'));
		vi.advanceTimersByTime(60000);
		expect(ondismiss).not.toHaveBeenCalled();
		toast()!.dispatchEvent(new MouseEvent('pointerleave'));
		vi.advanceTimersByTime(999);
		expect(ondismiss).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(ondismiss).toHaveBeenCalledTimes(1);
	});

	it('is replaced by the next one, which restarts the time', () => {
		const view = show(ok);
		vi.advanceTimersByTime(3000);
		view.set({ id: 2, tone: 'info', text: 'Other' });
		expect(document.querySelectorAll('.t-toast')).toHaveLength(1);
		expect(toast()?.textContent).toContain('Other');
		vi.advanceTimersByTime(3999);
		expect(view.ondismiss).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(view.ondismiss).toHaveBeenCalledWith(2);
	});

	it('goes at the top center with a maximum of 432 on desktop', () => {
		viewport(true);
		show(ok);
		expect(toast()!.style.maxWidth).toBe('432px');
		expect(toast()!.style.left).toBe('calc(50% - var(--t-page-bar,0px) / 2)');
		expect(toast()!.getAttribute('style')).toMatch(/top: calc\(16px \+ env\(safe-area-inset-top, ?0px\)\)/);
	});

	it('keeps its top gap clear of the iPhone safe area, on a phone too', () => {
		show(ok);
		expect(toast()!.getAttribute('style')).toMatch(/top: calc\(16px \+ env\(safe-area-inset-top, ?0px\)\)/);
	});

	it('draws the success icon as check_circle, like info and error, which are already in a circle', () => {
		const view = show(ok);
		const ok_ = toast()!.querySelector('path')!.getAttribute('d')!;
		expect(ok_.startsWith('m424-296 282-282-56-56-226 226-114-114-56 56 170 170Z')).toBe(true);
		expect(ok_).toContain('216q-83 0-156-31.5');
		view.set({ id: 2, tone: 'info', text: 'Other' });
		expect(toast()!.querySelector('path')!.getAttribute('d')).not.toBe(ok_);
	});
});

describe('the tones of a Toast', () => {
	for (const [tone, status, role] of [['success', 'done', 'status'], ['warning', 'attention', 'status'], ['danger', 'failed', 'alert']] as const) {
		it(`${tone} is painted in its tone with the symbol of ${status}, as ${role === 'alert' ? 'an alert' : 'a status'}`, async () => {
			const { STATUS_SYMBOLS } = await import('../../shared/status');
			show({ id: 1, tone, text: 'Texto' });
			expect(toast()!.classList.contains(`t-notice--${tone}`)).toBe(true);
			expect(toast()!.getAttribute('role')).toBe(role);
			expect(toast()!.querySelector('path')!.getAttribute('d')).toBe(STATUS_SYMBOLS[status].shapes[0].d);
		});
	}
});

describe('the tones a Toast had before, deprecated', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	beforeEach(() => {
		forgetDeprecations();
		warn.mockClear();
	});
	afterEach(() => {
		mode.development = true;
	});

	for (const [tone, now] of [['ok', 'success'], ['error', 'danger']] as const) {
		it(`${tone} looks as before and warns once in development that ${now} replaces it and when it is removed`, () => {
			const view = show({ id: 1, tone, text: 'Texto' });
			expect(toast()!.classList.contains(`t-notice--${tone}`)).toBe(true);
			view.set({ id: 2, tone, text: 'Otro' });
			expect(warn.mock.calls).toEqual([[`Toast: \`tone.${tone}\` is deprecated, use \`tone.${now}\`; it is removed in v0.16.0.`]]);
		});
	}

	it('does not warn in production, nor with the names of today', () => {
		const view = show(null);
		for (const [id, tone] of [[1, 'info'], [2, 'success'], [3, 'warning'], [4, 'danger']] as const) view.set({ id, tone, text: 'Texto' });
		mode.development = false;
		for (const [id, tone] of [[5, 'ok'], [6, 'error']] as const) view.set({ id, tone, text: 'Texto' });
		expect(warn).not.toHaveBeenCalled();
	});
});

describe('Toast symbols', () => {
	it('draws ok and error with the same symbol as the badges of done and failed', async () => {
		const { STATUS_SYMBOLS } = await import('../../shared/status');
		const view = show(ok);
		expect(toast()!.querySelector('path')!.getAttribute('d')).toBe(STATUS_SYMBOLS.done.shapes[0].d);
		view.set({ id: 2, tone: 'error', text: 'Failed' });
		expect(toast()!.querySelector('path')!.getAttribute('d')).toBe(STATUS_SYMBOLS.failed.shapes[0].d);
	});

	it('keeps its own symbol for info', async () => {
		const { STATUS_SYMBOLS } = await import('../../shared/status');
		show({ id: 3, tone: 'info', text: 'Note' });
		const d = toast()!.querySelector('path')!.getAttribute('d');
		for (const symbol of Object.values(STATUS_SYMBOLS)) for (const shape of symbol.shapes) expect(d).not.toBe(shape.d);
	});
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Toast from './Toast.svelte';

type Message = { id: number; tone: 'ok' | 'info' | 'error'; text: string; undoLabel?: string; onundo?: () => void };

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

	it('lasts 6 s when it carries Undo, and Undo is the only action, as an underlined text button', () => {
		const onundo = vi.fn();
		const { ondismiss } = show({ ...ok, undoLabel: 'Undo', onundo });
		const buttons = toast()!.querySelectorAll('button');
		expect(buttons).toHaveLength(1);
		expect(buttons[0].classList.contains('t-btn')).toBe(true);
		expect(buttons[0].classList.contains('t-btn--text')).toBe(true);
		vi.advanceTimersByTime(5999);
		expect(ondismiss).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(ondismiss).toHaveBeenCalledTimes(1);
	});

	it('runs onundo and dismisses when Undo is pressed', () => {
		const onundo = vi.fn();
		const { ondismiss } = show({ ...ok, undoLabel: 'Undo', onundo });
		(toast()!.querySelector('button') as HTMLElement).click();
		expect(onundo).toHaveBeenCalledTimes(1);
		expect(ondismiss).toHaveBeenCalledWith(1);
	});

	it('pauses its time while the pointer or the focus is on it', () => {
		const { ondismiss } = show({ ...ok, undoLabel: 'Undo' });
		vi.advanceTimersByTime(3000);
		toast()!.dispatchEvent(new MouseEvent('pointerenter'));
		vi.advanceTimersByTime(60000);
		expect(ondismiss).not.toHaveBeenCalled();
		toast()!.dispatchEvent(new MouseEvent('pointerleave'));
		vi.advanceTimersByTime(2999);
		expect(ondismiss).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(ondismiss).toHaveBeenCalledTimes(1);
	});

	it('pauses its time while the focus is on it', () => {
		const { ondismiss } = show(ok);
		toast()!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
		vi.advanceTimersByTime(60000);
		expect(ondismiss).not.toHaveBeenCalled();
		toast()!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
		vi.advanceTimersByTime(4000);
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
		expect(toast()!.style.left).toBe('50%');
		expect(toast()!.style.top).toBe('16px');
	});
});

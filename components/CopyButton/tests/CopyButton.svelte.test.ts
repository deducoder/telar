// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import CopyButton from '../CopyButton.svelte';

let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	const state = $state({ value: 'hola@example.com', label: 'Copiar', ...props });
	mounted = mount(CopyButton, { target: document.body, props: state as never });
	flushSync();
	return state;
}

const button = () => document.querySelector('button') as HTMLButtonElement;

function clipboard(impl: (text: string) => Promise<void> = async () => {}) {
	const writeText = vi.fn(impl);
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	return writeText;
}

async function pass(ms: number) {
	await vi.advanceTimersByTimeAsync(ms);
	flushSync();
}

async function press() {
	button().click();
	await pass(0);
}

beforeEach(() => {
	vi.useFakeTimers();
	clipboard();
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
	Reflect.deleteProperty(document, 'execCommand');
});

describe('CopyButton', () => {
	it('copies its value, as it is now, and tells the product', async () => {
		const write = clipboard();
		const oncopy = vi.fn();
		const state = setup({ oncopy });
		await press();
		expect(write.mock.calls).toEqual([['hola@example.com']]);
		expect(oncopy.mock.calls).toEqual([['hola@example.com']]);
		state.value = 'otro@example.com';
		flushSync();
		await press();
		expect(write).toHaveBeenLastCalledWith('otro@example.com');
	});

	it('is a tonal button of Telar with its icon and its name, and takes the other hierarchies, the small size and the attributes of a button', () => {
		setup();
		expect(button().className).toBe('t-btn t-btn--tonal');
		expect(button().type).toBe('button');
		expect(button().getAttribute('aria-label')).toBe('Copiar');
		expect(button().textContent).toContain('Copiar');
		expect(button().querySelector('svg.t-ico.t-ico--20')).not.toBeNull();
		unmount(mounted!);
		setup({ variant: 'secondary', small: true, id: 'copy' });
		expect(button().className).toBe('t-btn t-btn--secondary t-btn--small');
		expect(button().id).toBe('copy');
	});
});

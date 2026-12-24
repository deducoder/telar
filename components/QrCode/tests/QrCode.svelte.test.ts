// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import QrCode from '../QrCode.svelte';

let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	if (mounted) unmount(mounted);
	mounted = mount(QrCode, { target: document.body, props: { value: 'https://ejemplo.com', label: 'Código QR', ...props } as never });
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('QrCode', () => {
	it('draws only the QR on its tile: no written code, no button and no text', () => {
		setup();
		expect(document.body.children).toHaveLength(1);
		expect(document.querySelector('.t-qrtile')!.children).toHaveLength(1);
		expect(document.querySelector('.t-qrtile > svg.t-qr')).not.toBeNull();
		expect(document.body.textContent!.trim()).toBe('');
		expect(document.querySelector('button')).toBeNull();
	});
});

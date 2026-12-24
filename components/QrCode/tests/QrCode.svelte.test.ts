// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import qrcode from 'qrcode-generator';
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

	// The QR the library draws for a value at a level of correction, as a product would print it
	const printed = (value: string, level: 'L' | 'M' | 'Q' | 'H') => {
		const code = qrcode(0, level);
		code.addData(value);
		code.make();
		const size = code.getModuleCount();
		let d = '';
		for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
		return [`0 0 ${size} ${size}`, d];
	};
	const drawn = () => [document.querySelector('.t-qr')!.getAttribute('viewBox'), document.querySelector('.t-qr path')!.getAttribute('d')];

	it('draws the QR at the correction it is given, module by module, and at M with none', () => {
		const value = 'https://ejemplo.com/evento';
		setup({ value });
		expect(drawn()).toEqual(printed(value, 'M'));
		for (const correction of ['L', 'M', 'Q', 'H'] as const) {
			setup({ value, correction });
			expect(drawn(), correction).toEqual(printed(value, correction));
		}
	});
});

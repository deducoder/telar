// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import qrcode from 'qrcode-generator';
import { mode } from '../../shared/deprecated';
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
	mode.development = true;
	vi.restoreAllMocks();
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

	it('is an image with its name for a screen reader, and nothing else', () => {
		setup({ label: 'Código QR que abre ejemplo.com' });
		const said = [...document.body.querySelectorAll('[role], [aria-label]')].map((one) => [one.tagName, one.getAttribute('role'), one.getAttribute('aria-label')]);
		expect(said).toEqual([['svg', 'img', 'Código QR que abre ejemplo.com']]);
		expect(document.querySelector('[aria-hidden]')).toBeNull();
		expect(document.body.textContent!.trim()).toBe('');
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

	it('draws nothing with an empty value, not even its tile, and says nothing in the console', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		setup({ value: '' });
		expect(document.querySelector('.t-qrtile, svg, [role="img"]')).toBeNull();
		expect(warn).not.toHaveBeenCalled();
	});

	// The most letters a QR holds at each correction
	it.each([['L', 2953], ['M', 2331], ['Q', 1663], ['H', 1273]] as const)('draws nothing with a value that does not fit at %s, and the last one that fits', (correction, most) => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		setup({ value: 'a'.repeat(most), correction });
		expect(document.querySelector('.t-qr')).not.toBeNull();
		setup({ value: 'a'.repeat(most + 1), correction });
		expect(document.querySelector('.t-qrtile, svg, [role="img"]')).toBeNull();
	});

	it('warns once, and only in development, that a value does not fit', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const long = { value: 'a'.repeat(3000), label: 'Código del aviso' };
		mode.development = false;
		setup(long);
		expect(warn).not.toHaveBeenCalled();
		mode.development = true;
		setup(long);
		setup({ ...long, value: 'b'.repeat(3000) });
		expect(warn.mock.calls).toEqual([['QrCode: the value of «Código del aviso» does not fit in a QR at correction M, so nothing is drawn. Use a short link.']]);
	});
});

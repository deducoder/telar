// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import CodeDisplay from './CodeDisplay.svelte';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
	vi.restoreAllMocks();
});

function render(props: Record<string, unknown> = {}) {
	cmp = mount(CodeDisplay, {
		target: document.body,
		props: { value: '7F3K', label: 'Your code', qrLabel: 'QR code', copyLabel: 'Copy code', ...props } as never
	});
	flushSync();
}

const q = <T extends Element>(s: string) => document.querySelector<T>(s)!;

function clipboard(impl: (text: string) => Promise<void>) {
	const writeText = vi.fn(impl);
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	return writeText;
}

describe('CodeDisplay', () => {
	it('draws the QR as an svg on the light tile, with no network', () => {
		const fetchSpy = vi.fn();
		vi.stubGlobal('fetch', fetchSpy);
		render();
		const svg = q<SVGElement>('.t-qrtile > svg.t-qr');
		expect(svg.getAttribute('viewBox')).toMatch(/^0 0 \d+ \d+$/);
		expect(svg.getAttribute('role')).toBe('img');
		expect(svg.getAttribute('aria-label')).toBe('QR code');
		expect(svg.querySelectorAll('rect, path').length).toBeGreaterThan(0);
		expect(fetchSpy).not.toHaveBeenCalled();
		vi.unstubAllGlobals();
	});

	it('gives the svg no styles of its own beyond the ink token', () => {
		render();
		const svg = q<SVGElement>('.t-qr');
		expect(svg.innerHTML).not.toMatch(/#[0-9a-f]{3,8}/i);
		expect(svg.querySelector('style')).toBeNull();
		expect(svg.querySelector('g')!.getAttribute('style')).toBe('fill:var(--tinta)');
	});

	it('encodes the code: another value draws another QR', () => {
		render();
		const a = q('.t-qr').innerHTML;
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ value: 'ZZ99' });
		expect(q('.t-qr').innerHTML).not.toBe(a);
	});

	it('shows the code and announces it letter by letter', () => {
		render();
		expect(q('.val').textContent).toBe('7F3K');
		expect(q('.val').getAttribute('aria-label')).toBe('7 F 3 K');
		expect(q('.t-code-l').textContent).toBe('Your code');
	});

	it('copies the code and lets the product show its toast', async () => {
		const write = clipboard(async () => {});
		const oncopy = vi.fn();
		render({ oncopy });
		q<HTMLButtonElement>('.t-code-v button').click();
		await Promise.resolve();
		await Promise.resolve();
		expect(write).toHaveBeenCalledWith('7F3K');
		expect(oncopy).toHaveBeenCalledWith('7F3K');
	});

	it('tells the product when the copy fails and does not say it copied', async () => {
		clipboard(async () => {
			throw new Error('denied');
		});
		const oncopy = vi.fn();
		const oncopyerror = vi.fn();
		render({ oncopy, oncopyerror });
		q<HTMLButtonElement>('.t-code-v button').click();
		await new Promise((r) => setTimeout(r));
		expect(oncopy).not.toHaveBeenCalled();
		expect(oncopyerror).toHaveBeenCalledWith('7F3K');
	});

	it('has an accessible copy button', () => {
		render();
		const b = q<HTMLButtonElement>('.t-code-v button');
		expect(b.getAttribute('aria-label')).toBe('Copy code');
		expect(b.classList.contains('t-iconbtn')).toBe(true);
		expect(b.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
	});

	it('the compact code is a row with the copy button and no big value row', () => {
		render({ compact: true });
		expect(q('.t-code').classList.contains('t-code--compact')).toBe(true);
		expect(q('.t-code-t .val').textContent).toBe('7F3K');
		expect(q('.t-code > .t-iconbtn')).not.toBeNull();
		expect(document.querySelector('.t-code-v')).toBeNull();
	});

	it('the compact code leads to the full screen when tapped, by pointer or keyboard', () => {
		const onopen = vi.fn();
		render({ compact: true, onopen });
		q<HTMLElement>('.t-code--compact').click();
		expect(onopen).toHaveBeenCalledTimes(1);
		const t = q<HTMLElement>('.t-code-t');
		expect(t.getAttribute('role')).toBe('button');
		t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
		expect(onopen).toHaveBeenCalledTimes(2);
	});

	it('copying from the compact code does not open the full screen', async () => {
		clipboard(async () => {});
		const onopen = vi.fn();
		render({ compact: true, onopen });
		q<HTMLButtonElement>('.t-code > .t-iconbtn').click();
		await Promise.resolve();
		expect(onopen).not.toHaveBeenCalled();
	});

	it('the full code is not tappable', () => {
		render({ onopen: vi.fn() });
		expect(q('.t-code').getAttribute('role')).toBeNull();
	});
	it('draws only the QR and where it leads, with no code row and no copy button, when it is QR only', () => {
		render({ value: 'https://negocio.ejemplo/pagina', label: 'negocio.ejemplo/pagina', qrOnly: true });
		const code = q('.t-code');
		expect(code.classList.contains('t-code--qr')).toBe(true);
		expect(code.querySelector('.val')).toBeNull();
		expect(code.querySelector('button')).toBeNull();
		expect(code.querySelector('.t-code-v')).toBeNull();
		expect(q('.t-code > .t-code-l').textContent).toBe('negocio.ejemplo/pagina');
		expect(q('.t-qrtile > svg.t-qr').getAttribute('aria-label')).toBe('QR code');
	});
});

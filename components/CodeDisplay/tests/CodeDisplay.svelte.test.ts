// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import qrcode from 'qrcode-generator';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import CodeDisplay from '../CodeDisplay.svelte';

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

	it('encodes a QR value apart from the code it shows', () => {
		render({ value: 'mesa-order:n1:7F3K' });
		const alone = q('.t-qr').innerHTML;
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ qrValue: 'mesa-order:n1:7F3K' });
		expect(q('.val').textContent).toBe('7F3K');
		expect(q('.t-qr').innerHTML).toBe(alone);
	});

	it('encodes its code when it has no QR value apart', () => {
		render({ value: 'ZZ99', qrValue: 'ZZ99' });
		const same = q('.t-qr').innerHTML;
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ value: 'ZZ99' });
		expect(q('.t-qr').innerHTML).toBe(same);
	});

	// The modules the library draws for a value at a level of correction, as the product would draw them
	const modules = (value: string, level: 'L' | 'M' | 'Q' | 'H') => {
		const code = qrcode(0, level);
		code.addData(value);
		code.make();
		const size = code.getModuleCount();
		let d = '';
		for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
		return { viewBox: `0 0 ${size} ${size}`, d };
	};

	it('draws the QR at the high correction the product prints, module by module', () => {
		render({ qrValue: 'https://mesa.example/n1', qrCorrection: 'H' });
		const want = modules('https://mesa.example/n1', 'H');
		expect(q('.t-qr').getAttribute('viewBox')).toBe(want.viewBox);
		expect(q('.t-qr path').getAttribute('d')).toBe(want.d);
	});

	it('draws the QR at the medium correction when the product gives none, as before', () => {
		render({ qrValue: 'https://mesa.example/n1' });
		const want = modules('https://mesa.example/n1', 'M');
		expect(q('.t-qr').getAttribute('viewBox')).toBe(want.viewBox);
		expect(q('.t-qr path').getAttribute('d')).toBe(want.d);
	});

	it('keeps the QR of an ASCII value module by module, at every correction', () => {
		const value = String.fromCharCode(...Array.from({ length: 95 }, (_, i) => 32 + i));
		for (const level of ['L', 'M', 'Q', 'H'] as const) {
			if (cmp) unmount(cmp);
			document.body.innerHTML = '';
			render({ value, qrCorrection: level });
			const want = modules(value, level);
			expect(q('.t-qr').getAttribute('viewBox'), level).toBe(want.viewBox);
			expect(q('.t-qr path').getAttribute('d'), level).toBe(want.d);
		}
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

	it('copies the code it shows, not its QR value', async () => {
		const write = clipboard(async () => {});
		const oncopy = vi.fn();
		render({ qrValue: 'mesa-order:n1:7F3K', oncopy });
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

	it('copies the code also when the browser does not give the clipboard, with the old command', async () => {
		clipboard(async () => {
			throw new Error('denied');
		});
		const taken: string[] = [];
		Reflect.set(document, 'execCommand', (command: string) => {
			if (command === 'copy') taken.push((document.activeElement as HTMLTextAreaElement).value);
			return true;
		});
		const oncopy = vi.fn();
		const oncopyerror = vi.fn();
		render({ oncopy, oncopyerror });
		q<HTMLButtonElement>('.t-code-v button').click();
		await new Promise((r) => setTimeout(r));
		Reflect.deleteProperty(document, 'execCommand');
		expect(taken).toEqual(['7F3K']);
		expect(oncopy).toHaveBeenCalledWith('7F3K');
		expect(oncopyerror).not.toHaveBeenCalled();
		expect(document.querySelector('textarea')).toBeNull();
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
	describe('as a reward card', () => {
		const stamps = (earned: number) => ({ total: 10, earned, label: `${earned} de 10 sellos` });
		const card = (props: Record<string, unknown> = {}) =>
			render({ title: 'Café de regalo', progress: '4 de 10 · te faltan 6', stamps: stamps(4), ...props });
		const marks = () => [...document.querySelectorAll<HTMLElement>('.t-stamps > .t-stamp')];

		it('goes in a box with the title, the progress line, the stamps and then the QR and the code unchanged', () => {
			card();
			const box = q('.t-code');
			expect(box.classList.contains('t-code--card')).toBe(true);
			expect([...box.children].map((el) => el.className.split(' ')[0])).toEqual(['t-code-head', 't-stamps', 't-qrtile', 't-code-v', 't-code-l']);
			expect(q('.t-code-head > h3').textContent).toBe('Café de regalo');
			expect(q('.t-code-head > p').textContent).toBe('4 de 10 · te faltan 6');
			expect(q('.t-code-v > .val').textContent).toBe('7F3K');
		});

		it('is not a card without a title', () => {
			render({ stamps: stamps(4) });
			expect(q('.t-code').classList.contains('t-code--card')).toBe(false);
			expect(document.querySelector('.t-stamps')).toBeNull();
		});

		it('shows earned stamps with a check, pending ones with their number and the last one as the gift', () => {
			card();
			expect(marks()).toHaveLength(10);
			marks().slice(0, 4).forEach((m) => {
				expect(m.classList.contains('is-on')).toBe(true);
				expect(m.querySelector('svg.t-ico')).not.toBeNull();
			});
			marks().slice(4, 9).forEach((m, i) => {
				expect(m.classList.contains('is-on')).toBe(false);
				expect(m.textContent!.trim()).toBe(String(i + 5));
			});
			const gift = marks()[9];
			expect(gift.classList.contains('t-stamp--gift')).toBe(true);
			expect(gift.classList.contains('is-on')).toBe(false);
			expect(gift.querySelector('svg.t-ico')).not.toBeNull();
		});

		it('is read as one thing, not stamp by stamp', () => {
			card();
			const group = q('.t-stamps');
			expect(group.getAttribute('role')).toBe('img');
			expect(group.getAttribute('aria-label')).toBe('4 de 10 sellos');
			expect(group.querySelectorAll('[aria-hidden="true"], svg[aria-hidden="true"]').length).toBeGreaterThan(0);
		});

		it('fills the gift stamp when the card is complete', () => {
			card({ stamps: stamps(10) });
			expect(marks().every((m) => m.classList.contains('is-on'))).toBe(true);
			expect(marks()[9].classList.contains('t-stamp--gift')).toBe(true);
		});

		it('says it is paused with the progress line and no other change', () => {
			card({ paused: true, progress: 'En pausa · 4 de 10' });
			expect(q('.t-code').classList.contains('is-paused')).toBe(true);
			expect(q('.t-code-head > p').textContent).toBe('En pausa · 4 de 10');
		});
	});
});

describe('CodeDisplay, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		forgetDeprecations();
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		warn.mockRestore();
		mode.development = true;
	});

	it('warns once in development that it is removed in v0.16.0, and works the same', () => {
		render();
		unmount(cmp!);
		render();
		expect(warn.mock.calls).toEqual([['CodeDisplay: `CodeDisplay` is deprecated, use `QrCode` and `CopyButton`; it is removed in v0.16.0.']]);
		expect(q('.t-qrtile > svg.t-qr')).not.toBeNull();
		expect(q('.t-code-v > .val').textContent).toBe('7F3K');
	});

	it('does not warn in production', () => {
		mode.development = false;
		render();
		expect(warn).not.toHaveBeenCalled();
	});

	it('warns only about itself as a reward card, though it draws the box of StampCard', () => {
		render({ title: 'Tu tarjeta', stamps: { total: 10, earned: 4, label: '4 de 10 sellos' } });
		expect(warn.mock.calls.map(([text]) => String(text).split(':')[0])).toEqual(['CodeDisplay']);
		expect(q('.t-code--card h3').textContent).toBe('Tu tarjeta');
	});
});

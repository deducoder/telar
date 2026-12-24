// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mount, unmount, flushSync, createRawSnippet } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import Scanner from '../Scanner.svelte';

let cmp: ReturnType<typeof mount> | undefined;
let track: { stop: ReturnType<typeof vi.fn>; getCapabilities?: () => unknown; applyConstraints: ReturnType<typeof vi.fn> };
let getUserMedia: ReturnType<typeof vi.fn>;

beforeEach(() => {
	track = { stop: vi.fn(), getCapabilities: () => ({ torch: true }), applyConstraints: vi.fn(async () => {}) };
	getUserMedia = vi.fn(async () => ({ getVideoTracks: () => [track], getTracks: () => [track] }));
	Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
	HTMLMediaElement.prototype.play = vi.fn(async () => {});
	vi.useFakeTimers();
});
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
	document.body.style.overflow = '';
	vi.useRealTimers();
});

const sheet = createRawSnippet(() => ({ render: () => '<div id="sheet">result</div>' }));

function render(props: Record<string, unknown> = {}) {
	cmp = mount(Scanner, {
		target: document.body,
		props: {
			closeLabel: 'Close',
			torchLabel: 'Flashlight',
			hint: 'Point at the QR code',
			typeLabel: 'Type the code',
			deniedTitle: 'No camera access',
			deniedText: 'Allow the camera or type the code.',
			detector: { interval: 100, detect: async () => null },
			...props
		} as never
	});
	flushSync();
}

async function settle() {
	await vi.advanceTimersByTimeAsync(0);
	flushSync();
}

const q = <T extends Element>(s: string) => document.querySelector<T>(s);
const video = () => q<HTMLVideoElement>('.t-scanner > .cam > video')!;

describe('Scanner', () => {
	it('fills the screen over a camera and closes with the X', async () => {
		const onclose = vi.fn();
		render({ onclose });
		await settle();
		expect(q('.t-scanner')).not.toBeNull();
		expect(video().getAttribute('playsinline')).not.toBeNull();
		q<HTMLButtonElement>('.t-scanner-top button[aria-label="Close"]')!.click();
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('closes with Escape', async () => {
		const onclose = vi.fn();
		render({ onclose });
		await settle();
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('closes by swiping down, not by a short drag', async () => {
		const onclose = vi.fn();
		render({ onclose });
		await settle();
		const root = q<HTMLElement>('.t-scanner')!;
		const fire = (type: string, y: number) => root.dispatchEvent(new MouseEvent(type, { clientY: y, bubbles: true }));
		fire('pointerdown', 100);
		fire('pointerup', 130);
		expect(onclose).not.toHaveBeenCalled();
		fire('pointerdown', 100);
		fire('pointerup', 260);
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('asks the rear camera and stops it when it closes', async () => {
		render();
		await settle();
		expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: 'environment' }, audio: false });
		unmount(cmp!);
		cmp = undefined;
		expect(track.stop).toHaveBeenCalled();
	});

	it('shows the hint and always shows Type the code', async () => {
		const ontype = vi.fn();
		render({ ontype });
		await settle();
		expect(q('.t-scanner-hint')!.textContent).toBe('Point at the QR code');
		const b = q<HTMLButtonElement>('.t-scanner-bot button')!;
		expect(b.textContent).toContain('Type the code');
		b.click();
		expect(ontype).toHaveBeenCalledTimes(1);
	});

	it('hands a read code to the product and does not read the same one again for 2 s', async () => {
		const onscan = vi.fn();
		let next: string | null = 'ABC';
		render({ onscan, detector: { interval: 100, detect: async () => next } });
		await settle();
		Object.defineProperty(video(), 'readyState', { value: 4 });
		await vi.advanceTimersByTimeAsync(100);
		expect(onscan).toHaveBeenCalledTimes(1);
		expect(onscan).toHaveBeenCalledWith('ABC');
		await vi.advanceTimersByTimeAsync(1500);
		expect(onscan).toHaveBeenCalledTimes(1);
		await vi.advanceTimersByTimeAsync(600);
		expect(onscan).toHaveBeenCalledTimes(2);
		next = 'XYZ';
		await vi.advanceTimersByTimeAsync(100);
		expect(onscan).toHaveBeenLastCalledWith('XYZ');
	});

	it('reads nothing while the product has its sheet open and dims the camera', async () => {
		const onscan = vi.fn();
		render({ onscan, paused: true, detector: { interval: 100, detect: async () => 'ABC' }, children: sheet });
		await settle();
		Object.defineProperty(video(), 'readyState', { value: 4 });
		await vi.advanceTimersByTimeAsync(1000);
		expect(onscan).not.toHaveBeenCalled();
		expect(q('.t-scanner')!.classList.contains('is-dim')).toBe(true);
		expect(q('#sheet')).not.toBeNull();
	});

	it('keeps the camera ready after a read that the product did not find', async () => {
		const onscan = vi.fn();
		render({ onscan, detector: { interval: 100, detect: async () => 'ABC' } });
		await settle();
		Object.defineProperty(video(), 'readyState', { value: 4 });
		await vi.advanceTimersByTimeAsync(100);
		expect(getUserMedia).toHaveBeenCalledTimes(1);
		expect(track.stop).not.toHaveBeenCalled();
		expect(video().isConnected).toBe(true);
	});

	it('shows the flashlight on the right when the camera has one, and toggles it', async () => {
		render();
		await settle();
		const top = q('.t-scanner-top')!;
		const buttons = top.querySelectorAll('button');
		expect(buttons).toHaveLength(2);
		expect(buttons[1].getAttribute('aria-label')).toBe('Flashlight');
		expect(buttons[1].getAttribute('aria-pressed')).toBe('false');
		buttons[1].click();
		await settle();
		expect(track.applyConstraints).toHaveBeenCalledWith({ advanced: [{ torch: true }] });
		expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
	});

	it('does not show the flashlight when the camera has none', async () => {
		track.getCapabilities = () => ({});
		render();
		await settle();
		expect(q('.t-scanner-top')!.querySelectorAll('button')).toHaveLength(1);
		expect(q('[aria-label="Flashlight"]')).toBeNull();
	});

	it('without camera permission shows an empty state with Type the code as the main action', async () => {
		getUserMedia.mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
		const ontype = vi.fn();
		const onclose = vi.fn();
		render({ ontype, onclose });
		await settle();
		expect(q('.t-scanner')).toBeNull();
		expect(q('.t-empty h4')!.textContent).toBe('No camera access');
		expect(q('.t-empty p')!.textContent).toBe('Allow the camera or type the code.');
		const main = q<HTMLButtonElement>('.t-empty .t-btn--primary')!;
		expect(main.textContent).toContain('Type the code');
		main.click();
		expect(ontype).toHaveBeenCalledTimes(1);
		q<HTMLButtonElement>('button[aria-label="Close"]')!.click();
		expect(onclose).toHaveBeenCalledTimes(1);
	});

	it('keeps the product children, like the manual entry, when the camera is denied', async () => {
		getUserMedia.mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
		render({ children: sheet });
		await settle();
		expect(q('.t-empty')).not.toBeNull();
		expect(q('#sheet')).not.toBeNull();
	});

	it('takes its level from the sheet token in both branches, with no inline z-index', async () => {
		render();
		await settle();
		expect(q<HTMLElement>('.t-scanner')!.style.zIndex).toBe('');
		unmount(cmp!);
		cmp = undefined;
		getUserMedia.mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
		render();
		await settle();
		const denied = q<HTMLElement>('.t-scanner-denied')!;
		expect(denied).not.toBeNull();
		expect(denied.style.zIndex).toBe('');
	});

	it('names the dialog after its own label in both branches, not after the typing option', async () => {
		render();
		await settle();
		expect(q('[role="dialog"]')!.getAttribute('aria-label')).toBe('Escanear código');
		unmount(cmp!);
		cmp = undefined;
		getUserMedia.mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
		render({ label: 'Scan the code' });
		await settle();
		expect(q('[role="dialog"]')!.getAttribute('aria-label')).toBe('Scan the code');
	});

	it('closes with a link when it has closeHref, in both branches, and still tells the product', async () => {
		const onclose = vi.fn();
		render({ closeHref: '/home', onclose });
		await settle();
		const link = q<HTMLAnchorElement>('.t-scanner-top a[aria-label="Close"]')!;
		expect(link.getAttribute('href')).toBe('/home');
		expect(q('.t-scanner-top button[aria-label="Close"]')).toBeNull();
		link.addEventListener('click', (e) => e.preventDefault());
		link.click();
		expect(onclose).toHaveBeenCalledTimes(1);
		unmount(cmp!);
		cmp = undefined;
		getUserMedia.mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
		render({ closeHref: '/home' });
		await settle();
		expect(q('.t-scanner-denied a[aria-label="Close"]')!.getAttribute('href')).toBe('/home');
	});

	it('also shows the empty state when the device has no camera api', async () => {
		Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined });
		render();
		await settle();
		expect(q('.t-empty')).not.toBeNull();
	});
});

describe('Scanner camera size', () => {
	/** What every video knows of its camera: its size and a frame (2), or nothing yet (0). */
	function sized(readyState: number) {
		const proto = HTMLVideoElement.prototype as unknown as Record<string, unknown>;
		const known = readyState >= 1;
		for (const [key, value] of Object.entries({ readyState, videoWidth: known ? 640 : 0, videoHeight: known ? 480 : 0 })) Object.defineProperty(proto, key, { configurable: true, get: () => value });
		return () => ['readyState', 'videoWidth', 'videoHeight'].forEach((key) => delete proto[key]);
	}
	const scanner = () => q<HTMLElement>('.t-scanner')!;

	it('measures a video that already knows the size of its camera when it gets the stream, with no event to come, and shows it', async () => {
		const restore = sized(2);
		try {
			render();
			await settle();
			expect(scanner().style.getPropertyValue('--t-cam')).toBe(String(640 / 480));
			await vi.advanceTimersByTimeAsync(100);
			flushSync();
			expect(scanner().classList.contains('is-live')).toBe(true);
		} finally {
			restore();
		}
	});

	it('waits for the size of the camera and its first frame before it shows the video', async () => {
		let restore = sized(0);
		try {
			render();
			await settle();
			await vi.advanceTimersByTimeAsync(100);
			flushSync();
			expect(scanner().style.getPropertyValue('--t-cam')).toBe('');
			expect(scanner().classList.contains('is-live')).toBe(false);
			restore();
			restore = sized(2);
			video().dispatchEvent(new Event('loadeddata'));
			await vi.advanceTimersByTimeAsync(100);
			flushSync();
			expect(scanner().style.getPropertyValue('--t-cam')).toBe(String(640 / 480));
			expect(scanner().classList.contains('is-live')).toBe(true);
		} finally {
			restore();
		}
	});
});

describe('Scanner, deprecated', () => {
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
		document.body.innerHTML = '';
		render();
		expect(warn.mock.calls).toEqual([['Scanner: `Scanner` is deprecated; it is removed in v0.16.0.']]);
		expect(document.querySelector('.t-scanner')).not.toBeNull();
		expect(document.body.textContent).toContain('Point at the QR code');
	});

	it('does not warn in production', () => {
		mode.development = false;
		render();
		expect(warn).not.toHaveBeenCalled();
	});
});

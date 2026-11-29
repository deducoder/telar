// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createDetector } from '../scanner-detect';

const jsQR = vi.hoisted(() => vi.fn());
vi.mock('jsqr', () => ({ default: jsQR }));

afterEach(() => {
	vi.unstubAllGlobals();
	jsQR.mockReset();
});

describe('createDetector with BarcodeDetector', () => {
	it('uses the native detector, asks only for QR and returns the text', async () => {
		const detect = vi.fn(async () => [{ rawValue: 'ABC' }]);
		const Native = vi.fn(function (this: unknown) {
			(this as { detect: typeof detect }).detect = detect;
		});
		vi.stubGlobal('BarcodeDetector', Native);
		const d = await createDetector();
		const video = document.createElement('video');
		expect(await d.detect(video)).toBe('ABC');
		expect(Native).toHaveBeenCalledWith({ formats: ['qr_code'] });
		expect(detect).toHaveBeenCalledWith(video);
	});

	it('returns null when the frame has no code', async () => {
		vi.stubGlobal(
			'BarcodeDetector',
			vi.fn(function (this: unknown) {
				(this as { detect: () => Promise<unknown[]> }).detect = async () => [];
			})
		);
		const d = await createDetector();
		expect(await d.detect(document.createElement('video'))).toBeNull();
	});
});

describe('createDetector without BarcodeDetector', () => {
	function fakeVideo(width: number, height: number) {
		const video = document.createElement('video');
		Object.defineProperty(video, 'videoWidth', { value: width });
		Object.defineProperty(video, 'videoHeight', { value: height });
		return video;
	}

	function fakeCanvas() {
		const context = {
			drawImage: vi.fn(),
			getImageData: vi.fn((_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(4), width: w, height: h }))
		};
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
		return context;
	}

	it('falls back to the library, a few reads a second', async () => {
		fakeCanvas();
		jsQR.mockReturnValue({ data: 'ABC' });
		const d = await createDetector();
		expect(d.interval).toBeGreaterThanOrEqual(250);
		expect(await d.detect(fakeVideo(640, 480))).toBe('ABC');
	});

	it('reads a reduced canvas, never the full frame', async () => {
		const context = fakeCanvas();
		jsQR.mockReturnValue(null);
		const d = await createDetector();
		expect(await d.detect(fakeVideo(1920, 1080))).toBeNull();
		expect(jsQR.mock.calls[0][1]).toBe(480);
		expect(jsQR.mock.calls[0][2]).toBe(270);
		expect(context.drawImage).toHaveBeenCalled();
	});

	it('does not read before the camera has a frame', async () => {
		fakeCanvas();
		const d = await createDetector();
		expect(await d.detect(fakeVideo(0, 0))).toBeNull();
		expect(jsQR).not.toHaveBeenCalled();
	});
});

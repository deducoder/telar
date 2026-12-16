import { afterAll, describe, expect, it } from 'vitest';
import type { Page } from 'playwright';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('Scanner with a finger', () => {
	it('closes when the finger swipes down on the camera', async () => {
		const page = await openFixture('ScannerFixture', { width: 360, height: 760, touch: true });
		try {
			await page.raw.waitForSelector('.t-scanner > .cam > video', { state: 'attached' });
			await page.swipe({ x: 180, y: 200 }, { x: 180, y: 420 });
			expect(await page.evaluate(() => (window as unknown as { __closed: boolean }).__closed)).toBe(true);
		} finally {
			await page.close();
		}
	});
});


describe('Scanner camera', () => {
	/** A camera that is open but has not sent a frame yet: a canvas stream that draws nothing. */
	const stalled = (raw: Page) => raw.addInitScript(() => (MediaDevices.prototype.getUserMedia = async () => document.createElement('canvas').captureStream(0)));

	it('shows its background, the frame and the buttons, and keeps the video an unseen point, while the camera has sent no frame', async () => {
		const page = await openFixture('ScannerFixture', { width: 390, height: 844, touch: true, prepare: stalled });
		try {
			await page.raw.waitForSelector('.t-scanner > .cam > video', { state: 'attached' });
			await page.raw.waitForTimeout(600);
			expect(await page.raw.evaluate(() => document.querySelector('.t-scanner')!.classList.contains('is-live'))).toBe(false);
			// A point: it loads the camera in every browser, and what Safari on an iPhone draws first in its layer, unturned, is not seen
			expect(await page.style('.t-scanner > .cam > video', ['width', 'height', 'opacity'])).toEqual({ width: '1px', height: '1px', opacity: '0' });
			expect(await page.raw.locator('.t-scanner-top .t-iconbtn').first().isVisible()).toBe(true);
			expect(await page.raw.locator('.t-scanner-mid').isVisible()).toBe(true);
		} finally {
			await page.close();
		}
	});
});

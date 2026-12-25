import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

// The pages that draw a screen of a phone, how many screens each draws and the size of the phone
const pages = [
	['components/feedback', 1, 375, 548]
] as const;
const themes = ['light', 'dark'] as const;

describe('a screen of a phone in the manual keeps the proportions of the device', () => {
	for (const [path, count, w, h] of pages) {
		for (const [width, theme] of [390, 1440].flatMap((width) => themes.map((theme) => [width, theme] as const))) {
			it(`${path} at ${width}: every screen is ${w} by ${h} scaled by one factor, never stretched or cropped, opened in ${theme}`, async () => {
				const page = await openManual(path, { width, height: 900, theme });
				try {
					// The phone of a page of components loads when it is near the view
					await page.raw.locator('[data-device]').first().scrollIntoViewIfNeeded();
					await page.raw.frameLocator('[data-device] iframe').first().locator('.telar').first().waitFor();
					const devices = await page.raw.$$eval('[data-device]', (nodes) =>
						nodes.map((node) => {
							const box = node.getBoundingClientRect();
							const frame = node.querySelector('iframe')!.getBoundingClientRect();
							const style = node.querySelector('iframe')!.style;
							return { theme: node.getAttribute('data-device'), box: { w: box.width, h: box.height, x: box.x, y: box.y }, frame: { w: frame.width, h: frame.height, x: frame.x, y: frame.y }, css: { w: style.width, h: style.height } };
						})
					);
					expect(devices.length).toBe(count);
					expect(new Set(devices.map((one) => one.theme))).toEqual(new Set([theme]));
					for (const one of devices) {
						// The iframe is the device at its real size; what is seen is that, scaled
						expect(one.css).toEqual({ w: `${w}px`, h: `${h}px` });
						expect(one.box.w / one.box.h).toBeCloseTo(w / h, 2);
						expect(one.frame.w / one.frame.h).toBeCloseTo(w / h, 2);
						// Scaled down when the column is narrower than the device, never up
						expect(one.box.w).toBeLessThanOrEqual(w + 0.5);
						expect(one.box.w).toBeLessThanOrEqual(width);
						// On a wide page each is drawn close to its real size
						if (width >= 720) expect(one.box.w).toBeGreaterThan(340);
						// Nothing of the device is outside its box, and nothing of the box is empty
						expect(Math.abs(one.frame.w - one.box.w)).toBeLessThanOrEqual(2);
						expect(Math.abs(one.frame.h - one.box.h)).toBeLessThanOrEqual(2);
					}
					// The screen inside is a window of the device's own size: it is not laid out at the width of the page
					const sizes = await page.raw.$$eval('[data-device] iframe', (frames) => frames.map((frame) => [(frame as HTMLIFrameElement).contentWindow!.innerWidth, (frame as HTMLIFrameElement).contentWindow!.innerHeight]));
					for (const size of sizes) expect(size).toEqual([w, h]);
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				} finally {
					await page.close();
				}
			}, 60000);
		}
	}
});

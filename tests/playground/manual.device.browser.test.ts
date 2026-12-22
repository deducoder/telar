import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

// The pages that draw a screen of a phone, and how many screens each draws
const pages = [
	['foundations/screens-and-order', 2],
	['foundations/screen-flows', 13]
] as const;
const themes = ['light', 'dark'] as const;

describe('a screen of a phone in the manual keeps the proportions of the device', () => {
	for (const [path, count] of pages) {
		for (const [width, theme] of [390, 1440].flatMap((width) => themes.map((theme) => [width, theme] as const))) {
			it(`${path} at ${width}: every screen is 390 by 844 scaled by one factor, never stretched or cropped, opened in ${theme}`, async () => {
				const page = await openManual(path, { width, height: 900, theme });
				try {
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
						expect(one.css).toEqual({ w: '390px', h: '844px' });
						expect(one.box.w / one.box.h).toBeCloseTo(390 / 844, 2);
						expect(one.frame.w / one.frame.h).toBeCloseTo(390 / 844, 2);
						// Scaled down when the column is narrower than the device, never up
						expect(one.box.w).toBeLessThanOrEqual(390 + 0.5);
						expect(one.box.w).toBeLessThanOrEqual(width);
						// On a wide page each is drawn close to its real size
						if (width >= 720) expect(one.box.w).toBeGreaterThan(340);
						// Nothing of the device is outside its box, and nothing of the box is empty
						expect(Math.abs(one.frame.w - one.box.w)).toBeLessThanOrEqual(2);
						expect(Math.abs(one.frame.h - one.box.h)).toBeLessThanOrEqual(2);
					}
					// The screen inside is a window of the device's own size: it is not laid out at the width of the page
					const sizes = await page.raw.$$eval('[data-device] iframe', (frames) => frames.map((frame) => [(frame as HTMLIFrameElement).contentWindow!.innerWidth, (frame as HTMLIFrameElement).contentWindow!.innerHeight]));
					for (const size of sizes) expect(size).toEqual([390, 844]);
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				} finally {
					await page.close();
				}
			}, 60000);
		}
	}
});

describe('a desktop or tablet screen in the manual keeps the proportions of its device', () => {
	for (const [width, theme] of [390, 1440].flatMap((width) => themes.map((theme) => [width, theme] as const))) {
		it(`foundations/desktop-screens at ${width}: 1440 by 900, 1024 by 768 and 768 by 1024, each scaled by one factor and never cropped, opened in ${theme}`, async () => {
			const page = await openManual('foundations/desktop-screens', { width, height: 900, theme });
			try {
				const devices = await page.raw.$$eval('[data-device]', (nodes) =>
					nodes.map((node) => {
						const frame = node.querySelector('iframe')!;
						const box = node.getBoundingClientRect();
						const seen = frame.getBoundingClientRect();
						return { theme: node.getAttribute('data-device'), size: [frame.style.width, frame.style.height], box: [box.width, box.height], seen: [seen.width, seen.height], inside: [frame.contentWindow!.innerWidth, frame.contentWindow!.innerHeight] };
					})
				);
				expect(devices.length).toBe(7);
				expect(new Set(devices.map((one) => one.theme))).toEqual(new Set([theme]));
				const sizes = new Set(devices.map((one) => one.size.join('x')));
				expect(sizes).toEqual(new Set(['1440pxx900px', '1024pxx768px', '768pxx1024px']));
				for (const one of devices) {
					const [w, h] = one.size.map(parseFloat);
					expect(one.box[0] / one.box[1]).toBeCloseTo(w / h, 2);
					expect(one.seen[0] / one.seen[1]).toBeCloseTo(w / h, 2);
					expect(one.box[0]).toBeLessThanOrEqual(w + 0.5);
					expect(one.box[0]).toBeLessThanOrEqual(width);
					expect(Math.abs(one.seen[0] - one.box[0])).toBeLessThanOrEqual(2);
					expect(Math.abs(one.seen[1] - one.box[1])).toBeLessThanOrEqual(2);
					expect(one.inside).toEqual([w, h]);
				}
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 90000);
	}
});

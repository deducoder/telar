import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

// The camera of the harness sends its frames to the first video that plays it in the process of a test file, in WebKit: the checks that
// need frames are one test, alone in its file, so it is always that first video.
describe('Scanner camera with frames', () => {
	it('shows the video, born again out of a point, only in a box of the camera shape that covers the scanner, fades it in once, keeps it still, and shows it at once with less motion', async () => {
		const page = await openFixture('ScannerFixture', {
			width: 390,
			height: 844,
			touch: true,
			// Each state the video goes through on its way to be seen, as it changes
			prepare: (raw) =>
				raw.addInitScript(() => {
					const steps: string[] = [];
					(window as unknown as { __steps: string[] }).__steps = steps;
					const note = () => {
						const video = document.querySelector('.t-scanner > .cam > video');
						if (!video) return requestAnimationFrame(note);
						const style = getComputedStyle(video);
						const scanner = document.querySelector('.t-scanner')!;
						const step = scanner.classList.contains('is-live') ? 'live' : style.display === 'none' ? 'out' : style.width === '1px' ? 'point' : 'box';
						if (steps.at(-1) !== step) steps.push(step);
						if (step !== 'live') requestAnimationFrame(note);
					};
					requestAnimationFrame(note);
				})
		});
		const read = () =>
			page.evaluate(() => {
				const video = document.querySelector<HTMLVideoElement>('.t-scanner > .cam > video')!;
				const box = (el: Element) => {
					const { left, top, width, height } = el.getBoundingClientRect();
					return { left, top, width, height };
				};
				return { scanner: box(document.querySelector('.t-scanner')!), video: box(video), stream: [video.videoWidth, video.videoHeight], transition: getComputedStyle(video).transitionDuration };
			});
		try {
			await page.raw.waitForFunction(() => (window as unknown as { __steps: string[] }).__steps.at(-1) === 'live');
			// Before it is seen, the video left the page once, so the layer Safari draws it in is born again in its final box
			expect(await page.raw.evaluate(() => (window as unknown as { __steps: string[] }).__steps)).toEqual(['point', 'out', 'box', 'live']);
			const seen = await read();
			const [w, h] = seen.stream;
			expect(w).toBeGreaterThan(0);
			// The shape of the camera: a browser that draws the image whole inside the box still fills it
			expect(seen.video.width / seen.video.height).toBeCloseTo(w / h, 2);
			// It covers the scanner, centered: what is cut on one side is cut on the other
			expect(seen.video.left).toBeLessThanOrEqual(seen.scanner.left + 0.5);
			expect(seen.video.top).toBeLessThanOrEqual(seen.scanner.top + 0.5);
			expect(seen.video.left + seen.video.width).toBeGreaterThanOrEqual(seen.scanner.left + seen.scanner.width - 0.5);
			expect(seen.video.top + seen.video.height).toBeGreaterThanOrEqual(seen.scanner.top + seen.scanner.height - 0.5);
			expect(Math.abs(seen.video.left - seen.scanner.left - (seen.scanner.left + seen.scanner.width - seen.video.left - seen.video.width))).toBeLessThan(1);
			expect(seen.transition).not.toBe('0s');
			// After its fade it is fully seen, and from then on it does not change size or place
			await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('.t-scanner > .cam > video')!).opacity === '1', null, { timeout: 2000 });
			const still = (await read()).video;
			await page.raw.waitForTimeout(500);
			expect((await read()).video).toEqual(still);
			await page.raw.emulateMedia({ reducedMotion: 'reduce' });
			expect((await read()).transition).toBe('0s');
		} finally {
			await page.close();
		}
	});
});

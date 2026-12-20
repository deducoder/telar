import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The most a test of a page kept busy may take: each look waits for frames that a busy page draws far apart. */
const LOADED = 120_000;

const phone = { width: 380, height: 400 } as const;
const motion = (selector: string) => `(() => {
	const style = getComputedStyle(document.querySelector('${selector}'));
	return { property: style.transitionProperty, delay: style.transitionDelay, duration: style.transitionDuration, curve: style.transitionTimingFunction, clip: style.clipPath, transform: style.transform };
})()`;
type Motion = { property: string; delay: string; duration: string; curve: string; clip: string; transform: string };

describe('indicator that stretches', () => {
	for (const [name, ind, tap] of [
		['tab bar', '.t-tabbar-ind', (index: number) => `.t-tabbar a:nth-of-type(${index})`],
		['segmented control', '.t-seg-ind', (index: number) => `.t-seg button:nth-of-type(${index})`]
	] as const) {
		it(`the ${name} moves its leading edge first with the spring, whichever way it goes`, async () => {
			const page = await openFixture('IndicatorFixture', phone);
			try {
				await page.raw.click(tap(3));
				const right = (await page.raw.evaluate(motion(ind))) as Motion;
				expect(right.property).toBe('--t-r, --t-l');
				expect(right.delay).toBe('0s, 0.06s');
				expect(right.duration).toBe('0.4s, 0.4s');
				expect(right.curve.startsWith('linear(')).toBe(true);
				await page.raw.waitForFunction(atRest);
				await page.raw.click(tap(1));
				const left = (await page.raw.evaluate(motion(ind))) as Motion;
				expect(left.property).toBe('--t-l, --t-r');
				expect(left.delay).toBe('0s, 0.06s');
			} finally {
				await page.close();
			}
		});

		it(`the ${name} indicator is a clip of its full track, never scaled or moved`, async () => {
			const page = await openFixture('IndicatorFixture', phone);
			try {
				await page.raw.waitForFunction(atRest);
				const rest = (await page.raw.evaluate(motion(ind))) as Motion;
				expect(rest.transform).toBe('none');
				expect(rest.clip).toContain('inset(');
				expect(rest.clip).toContain('round');
			} finally {
				await page.close();
			}
		});
	}

	// The page is also kept busy at each frame, as a loaded machine does: it paints few frames, far apart
	it.each([0, 250])('stretches in the middle of the trip: wider than one option while it travels (page busy %i ms)', { timeout: LOADED }, async (busy) => {
		const page = await openFixture('IndicatorFixture', { ...phone, busy });
		try {
			await page.raw.click('.t-tabbar a:nth-of-type(4)');
			await page.raw.waitForFunction(atRest);
			// The way back is read at fixed moments of its time and not of the clock: its transitions are paused and taken 16 ms at a
			// time to their end, so a machine that paints few frames reads the same
			const spans = await page.raw.evaluate(`(async () => {
				const ind = document.querySelector('.t-tabbar-ind');
				document.querySelector('.t-tabbar a:nth-of-type(1)').click();
				await new Promise((resolve) => requestAnimationFrame(resolve));
				const moving = ind.getAnimations();
				moving.forEach((one) => one.pause());
				const end = Math.max(0, ...moving.map((one) => one.effect.getComputedTiming().endTime));
				const out = [];
				for (let at = 0; at <= end; at += 16) {
					moving.forEach((one) => (one.currentTime = at));
					const c = getComputedStyle(ind).clipPath.match(/inset\\(0px ([\\d.]+)% 0px ([\\d.]+)%/);
					if (c) out.push(100 - Number(c[1]) - Number(c[2]));
				}
				moving.forEach((one) => one.finish());
				return out;
			})()`);
			// The trip was seen: its transitions had started and the sample has more than its first and last moments
			expect((spans as number[]).length).toBeGreaterThan(2);
			// One option of four is 25 % of the track.
			expect(Math.max(...(spans as number[]))).toBeGreaterThan(25 * 1.05);
		} finally {
			await page.close();
		}
	});

	it('does not travel at all when the person asks for less motion', async () => {
		const page = await openFixture('IndicatorFixture', { ...phone, reducedMotion: true });
		try {
			for (const ind of ['.t-tabbar-ind', '.t-seg-ind']) {
				const style = (await page.raw.evaluate(motion(ind))) as Motion;
				expect(style.property, ind).toBe('none');
			}
		} finally {
			await page.close();
		}
	});
});

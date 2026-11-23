import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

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
				await page.raw.waitForTimeout(50);
				const right = (await page.raw.evaluate(motion(ind))) as Motion;
				expect(right.property).toBe('--t-r, --t-l');
				expect(right.delay).toBe('0s, 0.06s');
				expect(right.duration).toBe('0.4s, 0.4s');
				expect(right.curve.startsWith('linear(')).toBe(true);
				await page.raw.waitForTimeout(700);
				await page.raw.click(tap(1));
				await page.raw.waitForTimeout(50);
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
				await page.raw.waitForTimeout(100);
				const rest = (await page.raw.evaluate(motion(ind))) as Motion;
				expect(rest.transform).toBe('none');
				expect(rest.clip).toContain('inset(');
				expect(rest.clip).toContain('round');
			} finally {
				await page.close();
			}
		});
	}

	it('stretches in the middle of the trip: wider than one option while it travels', async () => {
		const page = await openFixture('IndicatorFixture', phone);
		try {
			await page.raw.click('.t-tabbar a:nth-of-type(4)');
			await page.raw.waitForTimeout(800);
			const spans = await page.raw.evaluate(`(async () => {
				document.querySelector('.t-tabbar a:nth-of-type(1)').click();
				const out = [];
				for (let i = 0; i < 14; i++) {
					await new Promise((resolve) => setTimeout(resolve, 30));
					const c = getComputedStyle(document.querySelector('.t-tabbar-ind')).clipPath.match(/inset\\(0px ([\\d.]+)% 0px ([\\d.]+)%/);
					if (c) out.push(100 - Number(c[1]) - Number(c[2]));
				}
				return out;
			})()`);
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

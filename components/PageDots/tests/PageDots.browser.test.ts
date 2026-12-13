import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
// What is seen of each dot: its box less the right edge of its clip
const widths = () =>
	[...document.querySelectorAll('.t-dots > span:not([id])')].map((dot) => {
		const [, right = 0] = getComputedStyle(dot).clipPath.replace(/^inset\(|round.*$|\)$/g, '').trim().split(/\s+/).map(parseFloat);
		return Math.round(dot.getBoundingClientRect().width - right);
	});
const current = () => [...document.querySelectorAll('.t-dots > span:not([id])')].findIndex((dot) => dot.getAttribute('aria-current') === 'true');

for (const theme of behaviorThemes) {
	describe(`PageDots under a full-width row (${theme})`, () => {
		it('moves the long dot to the card on screen: the one before shrinks while the new one grows', async () => {
			const page = await openFixture('PageDotsFixture', { ...phone, theme });
			try {
				await page.raw.waitForSelector('.t-dots');
				expect(await page.evaluate(current)).toBe(0);
				await page.evaluate(() => {
					const row = document.querySelector('.t-cardrow') as HTMLElement;
					row.scrollTo({ left: row.scrollWidth, behavior: 'instant' });
				});
				await page.raw.waitForFunction(() => document.querySelectorAll('.t-dots > span[aria-current="true"]')[0] === document.querySelectorAll('.t-dots > span:not([id])')[2]);
				// Halfway through the change both are between their two sizes. Read in the frame where the shrink of the one before has run
				// 40 ms: a fixed wait can end before the browser draws a frame, and the change only starts on that frame.
				const midway = await page.evaluate<number[]>(`new Promise((done) => {
					const widths = ${widths};
					const before = document.querySelector('.t-dots > span:not([id])');
					const look = () => {
						const shrink = before.getAnimations().find((one) => one.transitionProperty === 'clip-path');
						if (shrink && shrink.currentTime >= 40) done(widths());
						else requestAnimationFrame(look);
					};
					look();
				})`);
				expect(midway[0]).toBeGreaterThan(8);
				expect(midway[0]).toBeLessThan(20);
				expect(midway[2]).toBeGreaterThan(8);
				expect(midway[2]).toBeLessThan(20);
				await page.raw.waitForFunction(() => document.getAnimations().length === 0);
				expect(await page.evaluate(widths)).toEqual([8, 8, 20]);
			} finally {
				await page.close();
			}
		});

		it('does nothing when a dot is tapped: the row changes by sliding', async () => {
			const page = await openFixture('PageDotsFixture', { ...phone, theme });
			try {
				await page.raw.waitForSelector('.t-dots');
				await page.raw.locator('.t-dots > span:not([id])').nth(2).tap({ force: true });
				await page.raw.waitForTimeout(300);
				expect(await page.evaluate(() => document.querySelector('.t-cardrow')!.scrollLeft)).toBe(0);
				expect(await page.evaluate(current)).toBe(0);
			} finally {
				await page.close();
			}
		});
	});
}

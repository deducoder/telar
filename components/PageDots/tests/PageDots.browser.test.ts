import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
// What is seen of each dot: its box less the right edge of its clip
const widths = () =>
	[...document.querySelectorAll('.t-dots > span:not([id])')].map((dot) => {
		const [, right = 0] = getComputedStyle(dot).clipPath.replace(/^inset\(|round.*$|\)$/g, '').trim().split(/\s+/).map(parseFloat);
		return Math.round(dot.getBoundingClientRect().width - right);
	});
const current = () => [...document.querySelectorAll('.t-dots > span:not([id])')].findIndex((dot) => dot.getAttribute('aria-current') === 'true');

// The row is of the product: the dots follow whatever slides before them
for (const theme of behaviorThemes) {
	describe(`PageDots under a row of the product (${theme})`, () => {
		it('moves the long dot to the card on screen: the one before shrinks while the new one grows', async () => {
			const page = await openFixture('PageDotsFixture', { ...phone, theme });
			try {
				await page.raw.waitForSelector('.t-dots');
				expect(await page.evaluate(current)).toBe(0);
				// Halfway through the change both are between their two sizes. The change is caught as the long dot moves, before any
				// frame, and held at 40 ms to be read: watched frame by frame, a slow machine can draw it whole before the first look.
				const midway = await page.evaluate<number[]>(`new Promise((done) => {
					const widths = ${widths};
					const dots = [...document.querySelectorAll('.t-dots > span:not([id])')];
					const moved = new MutationObserver(() => {
						if (dots[2].getAttribute('aria-current') !== 'true') return;
						moved.disconnect();
						// Reading the style starts the transitions it is due
						for (const dot of dots) void getComputedStyle(dot).clipPath;
						const changes = dots.flatMap((dot) => dot.getAnimations());
						for (const change of changes) {
							change.pause();
							change.currentTime = 40;
						}
						const seen = widths();
						for (const change of changes) change.play();
						done(seen);
					});
					moved.observe(document.querySelector('.t-dots'), { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
					const row = document.querySelector('.slides');
					row.scrollTo({ left: row.scrollWidth, behavior: 'instant' });
				})`);
				expect(await page.evaluate(current)).toBe(2);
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
				expect(await page.evaluate<number>(`document.querySelector('.slides').scrollLeft`)).toBe(0);
				expect(await page.evaluate(current)).toBe(0);
			} finally {
				await page.close();
			}
		});
	});
}

describe('PageDots gives no warning of its own', () => {
	it('under a row of the product, in development', async () => {
		const told: string[] = [];
		const page = await openFixture('PageDotsFixture', { ...phone, prepare: async (raw) => void raw.on('console', (message) => message.type() === 'warning' && told.push(message.text())) });
		try {
			await page.raw.waitForSelector('.t-dots');
			expect(told).toEqual([]);
			// The same listener does hear a warning
			await page.evaluate(() => console.warn('heard'));
			await expect.poll(() => told).toEqual(['heard']);
		} finally {
			await page.close();
		}
	});
});

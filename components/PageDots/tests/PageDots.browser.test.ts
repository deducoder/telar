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

// A row of Telar and one of the product: the dots follow whatever slides before them
const rows = [
	{ what: 'a full-width row', fixture: 'PageDotsFixture', row: '.t-cardrow' },
	{ what: 'a row of the product', fixture: 'PageDotsPlainFixture', row: '.slides' }
];

for (const theme of behaviorThemes) for (const { what, fixture, row } of rows) {
	describe(`PageDots under ${what} (${theme})`, () => {
		it('moves the long dot to the card on screen: the one before shrinks while the new one grows', async () => {
			const page = await openFixture(fixture, { ...phone, theme });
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
					const row = document.querySelector('${row}');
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
			const page = await openFixture(fixture, { ...phone, theme });
			try {
				await page.raw.waitForSelector('.t-dots');
				await page.raw.locator('.t-dots > span:not([id])').nth(2).tap({ force: true });
				await page.raw.waitForTimeout(300);
				expect(await page.evaluate<number>(`document.querySelector('${row}').scrollLeft`)).toBe(0);
				expect(await page.evaluate(current)).toBe(0);
			} finally {
				await page.close();
			}
		});
	});
}

describe('PageDots gives no warning of its own', () => {
	const warnings = async (fixture: string) => {
		const told: string[] = [];
		const page = await openFixture(fixture, { ...phone, prepare: async (raw) => void raw.on('console', (message) => message.type() === 'warning' && told.push(message.text())) });
		try {
			await page.raw.waitForSelector('.t-dots');
			return told;
		} finally {
			await page.close();
		}
	};

	it('under a row of the product, in development', async () => {
		expect(await warnings('PageDotsPlainFixture')).toEqual([]);
		// The same listener does hear the development warning of the row that leaves
		expect(await warnings('PageDotsFixture')).toEqual(['CardRow: `CardRow` is deprecated; it is removed in v0.16.0.']);
	});
});

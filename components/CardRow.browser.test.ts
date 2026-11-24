import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, type FixturePage } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** Waits until the row stops: the same scrollLeft in 10 frames in a row. */
const settled = (page: FixturePage): Promise<number> =>
	page.raw.evaluate(
		() =>
			new Promise<number>((resolve) => {
				const row = document.querySelector('.t-cardrow')!;
				let last = -1;
				let still = 0;
				const tick = () => {
					still = row.scrollLeft === last ? still + 1 : 0;
					last = row.scrollLeft;
					if (still >= 10) resolve(last);
					else requestAnimationFrame(tick);
				};
				tick();
			})
	);

/** A finger swipe to the left over the row; WebKit cannot scroll under a finger (see `nativeTouch`), so there the same distance is a real wheel scroll. */
async function swipeLeft(page: FixturePage, distance: number): Promise<void> {
	const row = await page.rect('.t-cardrow');
	const y = row.top + 60;
	if (nativeTouch()) await page.swipe({ x: 330, y }, { x: 330 - distance, y }, 12);
	else {
		await page.raw.mouse.move(200, y);
		await page.raw.mouse.wheel(distance, 0);
	}
}

for (const theme of ['light', 'dark'] as const) {
	describe(`CardRow (${theme})`, () => {
		it('stops a horizontal swipe with a card aligned to the start, 16 from the edge', async () => {
			const page = await openFixture('CardRowFixture', { theme, width: 390, touch: nativeTouch() });
			try {
				await swipeLeft(page, 150);
				const left = await settled(page);
				expect(left, 'it moved').toBeGreaterThan(0);
				const aligned = () => page.evaluate<number[]>(`(() => { const row = document.querySelector('.t-cardrow').getBoundingClientRect(); return [...document.querySelectorAll('.t-card--feature')].map((c) => Math.round(c.getBoundingClientRect().left - row.left)); })()`);
				expect(await aligned(), 'a card is at 16 from the edge').toContain(16);
				await swipeLeft(page, 150);
				const next = await settled(page);
				expect(next, 'it moved again').toBeGreaterThan(left);
				expect(await aligned()).toContain(16);
			} finally {
				await page.close();
			}
		});
	});
}

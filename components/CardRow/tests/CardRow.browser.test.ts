import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, type FixturePage, behaviorThemes } from '../../../tests/repo/browser/harness';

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

for (const theme of behaviorThemes) {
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

		it('runs to the edge of the screen with the first card 16 from it and the next one peeking', async () => {
			const page = await openFixture('CardRowFixture', { theme, width: 390 });
			try {
				const row = await page.rect('.t-cardrow');
				expect([Math.round(row.left), Math.round(row.right)]).toEqual([0, 390]);
				expect(Math.round((await page.rect('#c1')).left)).toBe(16);
				const second = await page.rect('#c2');
				expect(second.left, 'the second card starts on the screen').toBeLessThan(390 - 16);
				expect(second.right, 'and goes on past its edge').toBeGreaterThan(390);
			} finally {
				await page.close();
			}
		});

		it('shows no scrollbar', async () => {
			const page = await openFixture('CardRowFixture', { theme, width: 390 });
			try {
				expect((await page.style('.t-cardrow', ['scrollbarWidth'])).scrollbarWidth).toBe('none');
				expect(
					await page.evaluate<string>(`getComputedStyle(document.querySelector('.t-cardrow'), '::-webkit-scrollbar').display`)
				).toBe('none');
				expect(await page.evaluate<boolean>(`(() => { const row = document.querySelector('.t-cardrow'); return row.scrollWidth > row.clientWidth && row.offsetHeight === row.clientHeight; })()`)).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('does not advance by itself while nobody touches it, however much time passes', async () => {
			const page = await openFixture('CardRowFixture', { theme, width: 390, touch: nativeTouch() });
			try {
				await page.raw.clock.install();
				const scroll = () => page.evaluate<number>(`document.querySelector('.t-cardrow').scrollLeft`);
				expect(await scroll()).toBe(0);
				await page.raw.clock.runFor(60_000);
				expect(await scroll()).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('stays where the person left it, however much time passes', async () => {
			const page = await openFixture('CardRowFixture', { theme, width: 390, touch: nativeTouch() });
			try {
				await swipeLeft(page, 150);
				const left = await settled(page);
				expect(left).toBeGreaterThan(0);
				await page.raw.clock.install();
				await page.raw.clock.runFor(60_000);
				expect(await page.evaluate<number>(`document.querySelector('.t-cardrow').scrollLeft`)).toBe(left);
			} finally {
				await page.close();
			}
		});
	});
}

describe('a row of small selling cards', () => {
	it('makes every card 144 wide and runs edge to edge of a 390 phone with the next card peeking', async () => {
		const page = await openFixture('CardRowFixture', { width: 390, height: 844, props: { small: '1' } });
		try {
			const row = await page.rect('.t-cardrow');
			expect([Math.round(row.left), Math.round(row.right)]).toEqual([0, 390]);
			for (const id of ['#c1', '#c2', '#c3']) expect(Math.round((await page.rect(id)).width)).toBe(144);
			expect(Math.round((await page.rect('#c1')).left)).toBe(16);
			const third = await page.rect('#c3');
			expect(third.left, 'the third card starts on the screen').toBeLessThan(390);
			expect(third.right, 'and goes on past its edge').toBeGreaterThan(390);
		} finally {
			await page.close();
		}
	});
});

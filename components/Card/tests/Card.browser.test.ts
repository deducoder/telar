import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`Card fixed (${theme})`, () => {
		for (const width of [360, 820, 1440]) {
			it(`measures 252 in all of its variants at ${width}`, async () => {
				const page = await openFixture('CardFixedFixture', { theme, width, height: 1000, props: { width: String(Math.min(width, 400)) } });
				try {
					const heights = await page.evaluate(() => Array.from(document.querySelectorAll('article')).map((a) => Math.round(a.getBoundingClientRect().height)));
					expect(heights).toEqual([252, 252, 252]);
				} finally {
					await page.close();
				}
			});
		}

		it('cuts the summary to one line with an ellipsis and keeps the total inside', async () => {
			const page = await openFixture('CardFixedFixture', { theme, width: 360, height: 1000 });
			try {
				const summary = await page.evaluate(() => {
					const el = document.querySelectorAll<HTMLElement>('.t-card-sum')[1];
					const cs = getComputedStyle(el);
					return { height: Math.round(el.getBoundingClientRect().height), overflow: cs.textOverflow, wrap: cs.whiteSpace, cut: el.scrollWidth > el.clientWidth };
				});
				expect(summary).toEqual({ height: 22, overflow: 'ellipsis', wrap: 'nowrap', cut: true });
			} finally {
				await page.close();
			}
		});

		it('puts the actions or the help at the bottom of the card, on the same line in every variant', async () => {
			const page = await openFixture('CardFixedFixture', { theme, width: 360, height: 1000 });
			try {
				const gaps = await page.evaluate(() =>
					Array.from(document.querySelectorAll('article')).map((a) => {
						const foot = a.querySelector('.t-card-foot')!.getBoundingClientRect();
						return Math.round(a.getBoundingClientRect().bottom - foot.bottom);
					})
				);
				expect(new Set(gaps).size).toBe(1);
			} finally {
				await page.close();
			}
		});

		it('outlines only the card whose detail is open, with the accent', async () => {
			const page = await openFixture('CardFixedFixture', { theme, width: 360, height: 1000 });
			try {
				const shadows = await page.evaluate(() => Array.from(document.querySelectorAll('article')).map((a) => getComputedStyle(a).boxShadow));
				expect(shadows[0]).toBe('none');
				expect(shadows[1]).not.toBe('none');
				expect(shadows[1]).toContain('inset');
				expect(shadows[2]).toBe('none');
			} finally {
				await page.close();
			}
		});
	});
}

describe('Card with a status', () => {
	it('shows the symbol and the name in the line of detail of the head, with no fill, and lets the title use the whole width of the card', async () => {
		const page = await openFixture('BadgePlainFixture');
		try {
			const [head, title, badge, time, fill] = await Promise.all([page.rect('#in-card .t-card-head'), page.rect('#in-card h4'), page.rect('#in-card .t-badge'), page.rect('#in-card .t-card-head > div > span > span:last-child'), page.style('#in-card .t-badge', ['backgroundColor'])]);
			expect(fill.backgroundColor).toBe('rgba(0, 0, 0, 0)');
			expect(title.width, 'the title takes the whole head').toBeCloseTo(head.width, 0);
			expect(badge.top, 'under the title').toBeGreaterThanOrEqual(title.bottom - 1);
			expect(badge.left).toBeCloseTo(title.left, 0);
			expect(time.left, 'the time follows the name').toBeGreaterThan(badge.right);
		} finally {
			await page.close();
		}
	});
});

describe('the type and the buttons of Card', () => {
	it('sets its title in sans 500, at 16/24, and holds buttons of 40, touched in 44', async () => {
		const page = await openFixture('CardFootFixture', { width: 390, height: 844, touch: true, props: { card: '326' } });
		try {
			expect(await page.style('article h4', ['fontSize', 'lineHeight', 'fontWeight'])).toEqual({ fontSize: '16px', lineHeight: '24px', fontWeight: '500' });
			expect((await page.style('article h4', ['fontFamily'])).fontFamily).toBe((await page.style('article .t-btn', ['fontFamily'])).fontFamily);
			for (const at of [0, 1]) {
				const button = page.raw.locator('.t-card-foot > .t-btn').nth(at);
				const box = (await button.boundingBox())!;
				expect(box.height).toBe(40);
				// 1.5 px outside its top and its bottom edge is inside the 44 the button takes
				const hit = await button.evaluate((el, [x, above, below]) => [above, below].map((y) => document.elementFromPoint(x, y) === el), [box.x + box.width / 2, box.y - 1.5, box.y + box.height + 1.5]);
				expect(hit).toEqual([true, true]);
			}
		} finally {
			await page.close();
		}
	});
});

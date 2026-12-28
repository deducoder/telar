import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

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

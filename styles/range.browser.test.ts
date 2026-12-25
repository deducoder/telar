import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

/** The free space between a sign and the number of its field, which starts or ends at the padding. */
const free = (page: FixturePage, id: string) =>
	page.raw.locator(`#${id}`).evaluate((field) => {
		const box = field.getBoundingClientRect();
		const { paddingLeft, paddingRight, borderLeftWidth } = getComputedStyle(field);
		const [pre, suf] = ['.pre', '.suf'].map((one) => field.parentElement!.querySelector(one)?.getBoundingClientRect());
		const [from, to] = [box.left + parseFloat(borderLeftWidth) + parseFloat(paddingLeft), box.right - parseFloat(borderLeftWidth) - parseFloat(paddingRight)];
		return pre ? from - pre.right : suf ? suf.left - to : from - box.left;
	});

describe('the two fields of a range', () => {
	it('leave the sign of an amount and the one of a percentage out of their number, and no room where there is none', async () => {
		const page = await openFixture('RangeStyleFixture', { width: 320, height: 400 });
		try {
			expect(await free(page, 'money')).toBeGreaterThanOrEqual(4);
			expect(await free(page, 'percent')).toBeGreaterThanOrEqual(4);
			expect(await free(page, 'number')).toBe(17);
		} finally {
			await page.close();
		}
	});
});

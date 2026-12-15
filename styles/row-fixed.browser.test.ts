import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// A fixed row (`t-row--fixed`): its second line stays in one line and ends in an ellipsis
const phone = { width: 390, height: 844, touch: true } as const;
type Opened = Awaited<ReturnType<typeof openFixture>>;
const line = (page: Opened, row: string) =>
	page.raw.locator(`${row} small`).first().evaluate((el) => {
		const { textOverflow, whiteSpace } = getComputedStyle(el);
		return { height: el.getBoundingClientRect().height, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, textOverflow, whiteSpace };
	});

describe('a row with the class that fixes its second line', () => {
	for (const [name, long, short] of [
		['a row that is a link', '#fixed-long', '#fixed-short'],
		['a row that opens', '#open-long', '#open-short']
	] as const) {
		it(`cuts a long second line of ${name} in one line with an ellipsis, and the row is as tall as one whose text fits`, async () => {
			const page = await openFixture('RowFixedFixture', phone);
			try {
				const small = await line(page, long);
				expect(small.height).toBeCloseTo(18, 1);
				expect(small.scrollWidth).toBeGreaterThan(small.clientWidth);
				expect(small.textOverflow).toBe('ellipsis');
				expect(small.whiteSpace).toBe('nowrap');
				const [cut, fits] = await Promise.all([page.rect(long), page.rect(short)]);
				expect(cut.height).toBeCloseTo(fits.height, 1);
				expect(Math.round(cut.width)).toBe(390 - 32);
			} finally {
				await page.close();
			}
		});
	}

	it('leaves a row without the class as it was: a long second line goes on to more lines and the row grows', async () => {
		const page = await openFixture('RowFixedFixture', phone);
		try {
			const [wraps, fits] = await Promise.all([page.rect('#free-long'), page.rect('#free-short')]);
			expect(wraps.height).toBeGreaterThan(fits.height);
			expect((await line(page, '#free-long')).height).toBeGreaterThan(18);
		} finally {
			await page.close();
		}
	});
});

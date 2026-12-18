import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of ['light', 'dark'] as const) {
	describe(`the arrow of a row (${theme})`, () => {
		it('is 20 in a loose row, as in a row of a group, and lines up with it at the same distance from the right edge', async () => {
			const page = await openFixture('RowArrowFixture', { theme, width: 390, height: 400 });
			try {
				const arrow = (row: string) =>
					page.raw.evaluate((row) => {
						const box = document.getElementById('loose')!.parentElement!.getBoundingClientRect();
						const ico = document.querySelector(`#${row} > .t-ico`)!.getBoundingClientRect();
						return { size: [ico.width, ico.height], right: Math.round(box.right - parseFloat(getComputedStyle(document.getElementById('loose')!.parentElement!).paddingRight) - ico.right) };
					}, row);
				const loose = await arrow('loose');
				const grouped = await arrow('grouped');
				expect(loose.size).toEqual([20, 20]);
				expect(grouped.size).toEqual([20, 20]);
				expect(loose.right).toBe(grouped.right);
			} finally {
				await page.close();
			}
		});
	});
}

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('ActionSheet with a finger', () => {
	it('closes when the finger drags it down', async () => {
		const page = await openFixture('ActionSheetFixture', { width: 360, height: 760, touch: true });
		try {
			expect(await page.evaluate(() => !!document.querySelector('[role="dialog"]'))).toBe(true);
			const head = await page.rect('.t-actsheet .t-sheet-head');
			const x = head.left + head.width / 2;
			await page.swipe({ x, y: head.top + 4 }, { x, y: head.top + 300 });
			// It goes down for 200 ms before it leaves the page.
			await page.raw.waitForFunction(() => !document.querySelector('[role="dialog"]'));
		} finally {
			await page.close();
		}
	});
});

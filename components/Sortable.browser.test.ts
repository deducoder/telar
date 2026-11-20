import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('Sortable with a finger', () => {
	it('moves an item down when the finger drags its handle, without scrolling the page', async () => {
		const page = await openFixture('SortableFixture', { width: 360, height: 760, touch: true });
		try {
			const grip = await page.rect('.t-sort .it:nth-of-type(1) .grip');
			const second = await page.rect('.t-sort .it:nth-of-type(2)');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			await page.swipe(at, { x: at.x, y: second.top + second.height + 8 }, 12);
			expect(await page.evaluate(() => (window as unknown as { __order: string[] }).__order)).toEqual(['b', 'a', 'c']);
			expect(await page.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

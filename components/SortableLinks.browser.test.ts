import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('SortableLinks in a real browser', () => {
	it('puts the grip at the left, 44 by 44, and the link takes the rest of the row', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const page = await openFixture('SortableLinksFixture', { theme });
			try {
				const row = await page.rect('.t-srow:nth-of-type(1)');
				const grip = await page.rect('.t-srow:nth-of-type(1) .t-grip');
				const link = await page.rect('.t-srow:nth-of-type(1) .t-dl-row');
				expect([grip.width, grip.height], theme).toEqual([44, 44]);
				expect(grip.left, theme).toBeLessThan(link.left);
				expect(link.right, theme).toBeGreaterThan(row.right - 12);
				expect(await page.style('.t-srow:nth-of-type(1) .t-grip', ['color']), theme).not.toEqual(await page.style('.t-srow:nth-of-type(1) .t-dl-row', ['color']));
			} finally {
				await page.close();
			}
		}
	});

	it('opens the row when it is tapped outside the grip', async () => {
		const page = await openFixture('SortableLinksFixture', { touch: true });
		try {
			await page.raw.locator('.t-srow:nth-of-type(2) .t-dl-row').tap();
			expect(await page.evaluate(() => location.hash)).toBe('#open-b');
			expect(await page.evaluate(() => (window as unknown as { __order: string[] }).__order)).toEqual(['a', 'b', 'c']);
		} finally {
			await page.close();
		}
	});

	it('reorders only when the finger drags the grip, and emits the new order', async () => {
		const page = await openFixture('SortableLinksFixture', { touch: true });
		try {
			const grip = await page.rect('.t-srow:nth-of-type(1) .t-grip');
			const third = await page.rect('.t-srow:nth-of-type(3)');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			await page.swipe(at, { x: at.x, y: third.top + third.height - 4 }, 14);
			expect(await page.evaluate(() => (window as unknown as { __order: string[] }).__order)).toEqual(['b', 'c', 'a']);
			expect(await page.evaluate(() => location.hash)).toBe('');
		} finally {
			await page.close();
		}
	});

	it('puts the help 8 below the group of rows, as the canvas draws it', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const page = await openFixture('SortableLinksFixture', { theme });
			try {
				const group = await page.rect('.t-group');
				const help = await page.rect('.t-group + .t-help');
				expect(help.top - group.bottom, theme).toBe(8);
			} finally {
				await page.close();
			}
		}
	});
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

async function opened(side: 'left' | 'right') {
	const page = await openFixture('MenuFixture', { width: 360, height: 760, props: { side } });
	await page.raw.click('button[aria-haspopup="menu"]');
	await page.raw.waitForSelector('.t-menu');
	return page;
}

describe('menu placement', () => {
	it('aligns to the right edge of a trigger that sits on the right of the screen', async () => {
		const page = await opened('right');
		try {
			const trigger = await page.rect('button[aria-haspopup="menu"]');
			const menu = await page.rect('.t-menu');
			expect(menu.right).toBeCloseTo(trigger.right, 0);
			expect(menu.left).toBeGreaterThanOrEqual(0);
			expect(menu.right).toBeLessThanOrEqual(360);
		} finally {
			await page.close();
		}
	});

	it('aligns to the left edge when the right edge would leave the screen', async () => {
		const page = await opened('left');
		try {
			const trigger = await page.rect('button[aria-haspopup="menu"]');
			const menu = await page.rect('.t-menu');
			expect(menu.left).toBeCloseTo(trigger.left, 0);
			expect(menu.left).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('Sortable with a finger', () => {
	it('moves an item down when the finger drags its handle, without scrolling the page', async () => {
		const page = await openFixture('SortableFixture', { width: 360, height: 760, touch: true });
		try {
			const grip = await page.rect('.t-sort .it:nth-of-type(1) .t-grip');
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

describe('Sortable with the keyboard', () => {
	const order = (page: Awaited<ReturnType<typeof openFixture>>) => page.evaluate(() => (window as unknown as { __order: string[] }).__order);

	it('lifts with Space, moves with the arrows keeping the focus on the handle, and drops with Enter', async () => {
		const page = await openFixture('SortableFixture');
		try {
			await page.raw.locator('.t-grip').first().focus();
			await page.raw.keyboard.press('Space');
			await page.raw.keyboard.press('ArrowDown');
			await page.raw.keyboard.press('ArrowDown');
			expect(await order(page)).toEqual(['b', 'c', 'a']);
			expect(await page.raw.evaluate(() => document.activeElement === document.querySelectorAll('.t-grip')[2])).toBe(true);
			expect(await page.raw.locator('.t-grip[aria-pressed="true"]').count()).toBe(1);
			await page.raw.keyboard.press('Enter');
			expect(await page.raw.locator('.t-grip[aria-pressed="true"]').count()).toBe(0);
			expect(await order(page)).toEqual(['b', 'c', 'a']);
		} finally {
			await page.close();
		}
	});

	it('puts the item back with Escape', async () => {
		const page = await openFixture('SortableFixture');
		try {
			await page.raw.locator('.t-grip').nth(1).focus();
			await page.raw.keyboard.press('Space');
			await page.raw.keyboard.press('ArrowUp');
			expect(await order(page)).toEqual(['b', 'a', 'c']);
			await page.raw.keyboard.press('Escape');
			expect(await order(page)).toEqual(['a', 'b', 'c']);
			expect(await page.raw.evaluate(() => document.activeElement === document.querySelectorAll('.t-grip')[1])).toBe(true);
		} finally {
			await page.close();
		}
	});
});

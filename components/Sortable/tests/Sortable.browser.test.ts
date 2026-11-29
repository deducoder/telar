import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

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

describe('Sortable keeps a dragged row inside its list', () => {
	for (const touch of [true, false]) {
		it(`stops the row at the top of the first row and the bottom of the last, dragged with ${touch ? 'a finger' : 'the pointer'}`, async () => {
			const page = await openFixture('SortableFixture', { width: 360, height: 760, touch });
			try {
				const rows = '.t-sort .it';
				const first = await page.rect(`${rows}:nth-of-type(1)`);
				const last = await page.rect(`${rows}:nth-of-type(3)`);
				const grip = await page.rect(`${rows}:nth-of-type(2) .t-grip`);
				const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
				const hold = async (to: number) => {
					if (touch) {
						const finger = await page.finger();
						await finger.down(at);
						for (let i = 1; i <= 12; i++) await finger.move({ x: at.x, y: at.y + ((to - at.y) * i) / 12 });
						return async () => finger.up();
					}
					await page.raw.mouse.move(at.x, at.y);
					await page.raw.mouse.down();
					await page.raw.mouse.move(at.x, to, { steps: 12 });
					return () => page.raw.mouse.up();
				};
				const up = await hold(2);
				expect((await page.rect(`${rows}.is-lifted`)).top).toBeGreaterThanOrEqual(first.top - 0.5);
				await up();
				const down = await hold(740);
				const lifted = await page.rect(`${rows}.is-lifted`);
				expect(lifted.top + lifted.height).toBeLessThanOrEqual(last.top + last.height + 0.5);
				await down();
			} finally {
				await page.close();
			}
		});
	}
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

describe('Sortable when its list goes away during a drag', () => {
	it('does not throw when the finger keeps moving and lifts', async () => {
		const page = await openFixture('SortableFixture', { touch: true });
		const errors: string[] = [];
		page.raw.on('pageerror', (error) => errors.push(error.message));
		try {
			const grip = await page.rect('.t-sort .it:nth-of-type(2) .t-grip');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			const finger = await page.finger();
			await finger.down(at);
			await finger.move({ x: at.x, y: at.y + 10 });
			await page.evaluate(() => (window as unknown as { __hide: () => void }).__hide());
			await finger.move({ x: at.x, y: at.y + 30 });
			await finger.move({ x: at.x, y: at.y + 50 });
			await finger.up();
			await page.raw.waitForTimeout(50);
			expect(errors).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

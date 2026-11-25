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

	for (const touch of [true, false]) {
		it(`stops the dragged row at the top of the first row and the bottom of the last, dragged with ${touch ? 'a finger' : 'the pointer'}`, async () => {
			const page = await openFixture('SortableLinksFixture', { touch });
			try {
				const first = await page.rect('.t-srow:nth-of-type(1)');
				const last = await page.rect('.t-srow:nth-of-type(3)');
				const grip = await page.rect('.t-srow:nth-of-type(2) .t-grip');
				const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
				const hold = async (to: number) => {
					if (touch) {
						const finger = await page.finger();
						await finger.down(at);
						for (let i = 1; i <= 14; i++) await finger.move({ x: at.x, y: at.y + ((to - at.y) * i) / 14 });
						return () => finger.up();
					}
					await page.raw.mouse.move(at.x, at.y);
					await page.raw.mouse.down();
					await page.raw.mouse.move(at.x, to, { steps: 14 });
					return () => page.raw.mouse.up();
				};
				// The row that is dragged is the one with a transform
				const dragged = () => page.raw.evaluate((sel) => {
					const row = [...document.querySelectorAll<HTMLElement>(sel)].find((r) => r.style.transform)!;
					const box = row.getBoundingClientRect();
					return { top: box.top, bottom: box.bottom };
				}, '.t-srow');
				const up = await hold(2);
				expect((await dragged()).top).toBeGreaterThanOrEqual(first.top - 0.5);
				await up();
				const down = await hold(740);
				expect((await dragged()).bottom).toBeLessThanOrEqual(last.top + last.height + 0.5);
				await down();
			} finally {
				await page.close();
			}
		});
	}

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

describe('SortableLinks when its list goes away during a drag', () => {
	it('does not throw when the finger keeps moving and lifts', async () => {
		const page = await openFixture('SortableLinksFixture', { touch: true });
		const errors: string[] = [];
		page.raw.on('pageerror', (error) => errors.push(error.message));
		try {
			const grip = await page.rect('.t-srow:nth-of-type(2) .t-grip');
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

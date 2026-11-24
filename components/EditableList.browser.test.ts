import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('EditableList in a real browser', () => {
	it('keeps the amount at 96 on the phone and in the panel of 560, and the add button at the width of the list', async () => {
		for (const panel of ['328', '560']) {
			for (const theme of ['light', 'dark'] as const) {
				const page = await openFixture('EditableListFixture', { theme, props: { panel } });
				try {
					const amount = await page.rect('.t-rep-row:nth-of-type(1) .t-affix');
					const list = await page.rect('.t-rep');
					const add = await page.rect('.t-rep > .t-btn');
					expect(amount.width, `${panel} ${theme}`).toBe(96);
					expect(Math.round(add.width), `${panel} ${theme}`).toBe(Math.round(list.width));
					const grip = await page.rect('.t-rep-row .t-grip');
					expect([grip.width, grip.height]).toEqual([44, 44]);
				} finally {
					await page.close();
				}
			}
		}
	});

	it('lets the name field take what the other three leave', async () => {
		const page = await openFixture('EditableListFixture', { props: { panel: '328' } });
		try {
			const row = await page.rect('.t-rep-row:nth-of-type(1)');
			const name = await page.rect('.t-rep-row:nth-of-type(1) > .t-input');
			expect(name.width).toBeGreaterThan(60);
			expect(name.right).toBeLessThan(row.right);
		} finally {
			await page.close();
		}
	});

	it('has no grip when there is a single row', async () => {
		const page = await openFixture('EditableListFixture', { props: { count: '1' } });
		try {
			expect(await page.raw.locator('.t-grip').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('reorders a row when a finger drags its grip', async () => {
		const page = await openFixture('EditableListFixture', { touch: true });
		try {
			const grip = await page.rect('.t-rep-row:nth-of-type(1) .t-grip');
			const third = await page.rect('.t-rep-row:nth-of-type(3)');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			await page.swipe(at, { x: at.x, y: third.top + third.height - 4 }, 14);
			expect(await page.evaluate(() => (window as unknown as { __rows: string[] }).__rows)).toEqual(['r2', 'r3', 'r1']);
			expect(await page.raw.locator('.t-rep-row input.t-input').first().inputValue()).toBe('Option 2');
		} finally {
			await page.close();
		}
	});

	for (const touch of [true, false]) {
		const how = touch ? 'a finger' : 'the pointer';
		const drag = async (page: Awaited<ReturnType<typeof openFixture>>, to: (at: { x: number; y: number }) => number[]) => {
			const grip = await page.rect('.t-rep-row:nth-of-type(2) .t-grip');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			const ys = to(at);
			if (touch) {
				const finger = await page.finger();
				await finger.down(at);
				for (const y of ys) await finger.move({ x: at.x, y });
				return () => finger.up();
			}
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.mouse.down();
			for (const y of ys) await page.raw.mouse.move(at.x, y);
			return () => page.raw.mouse.up();
		};
		const path = (from: number, to: number) => Array.from({ length: 14 }, (_, i) => from + ((to - from) * (i + 1)) / 14);
		/** The rows with the transform of the drag, and the error of the one that is dragged. */
		const state = (page: Awaited<ReturnType<typeof openFixture>>) =>
			page.raw.evaluate(() => {
				const row = [...document.querySelectorAll<HTMLElement>('.t-rep-row')].find((r) => r.style.transform)!;
				const error = row.nextElementSibling?.classList.contains('t-help--error') ? (row.nextElementSibling as HTMLElement) : null;
				const add = document.querySelector<HTMLElement>('.t-rep > .t-btn')!;
				const box = row.getBoundingClientRect();
				const errorBox = error?.getBoundingClientRect();
				return { top: box.top, bottom: box.bottom, errorTop: errorBox?.top ?? null, errorBottom: errorBox?.bottom ?? null, addTop: add.getBoundingClientRect().top };
			});

		it(`stops the dragged row and its error at the top of the first row and above the add button, dragged with ${how}`, async () => {
			const page = await openFixture('EditableListFixture', { touch, props: { errorOn: 'r2' } });
			try {
				const first = await page.rect('.t-rep-row:nth-of-type(1)');
				const up = await drag(page, (at) => path(at.y, 2));
				expect((await state(page)).top).toBeGreaterThanOrEqual(first.top - 0.5);
				await up();
				const down = await drag(page, (at) => path(at.y, 740));
				const end = await state(page);
				expect(end.errorBottom ?? end.bottom).toBeLessThanOrEqual(end.addTop - 8 + 0.5);
				await down();
			} finally {
				await page.close();
			}
		});

		it(`moves the error message with its row while it is dragged with ${how}`, async () => {
			const page = await openFixture('EditableListFixture', { touch, props: { errorOn: 'r2' } });
			try {
				const row = await page.rect('.t-rep-row:nth-of-type(2)');
				const error = await page.rect('.t-rep > .t-help--error');
				const up = await drag(page, (at) => path(at.y, at.y - 20));
				const moved = await state(page);
				expect(moved.top).toBeLessThan(row.top - 10);
				expect(moved.errorTop! - moved.bottom).toBeCloseTo(error.top - (row.top + row.height), 0);
				await up();
			} finally {
				await page.close();
			}
		});
	}

	it('lets the name grow up to the remove button when there is no amount', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const page = await openFixture('EditableListFixture', { theme, props: { nameOnly: '1' } });
			try {
				expect(await page.raw.locator('.t-rep-row .t-affix').count()).toBe(0);
				const name = await page.rect('.t-rep-row:nth-of-type(1) > .t-input');
				const remove = await page.rect('.t-rep-row:nth-of-type(1) > .t-iconbtn');
				expect(Math.round(remove.left - name.right), theme).toBe(4);
				expect(name.width).toBeGreaterThan(200);
			} finally {
				await page.close();
			}
		}
	});
});

describe('EditableList when its list goes away during a drag', () => {
	it('does not throw when the finger keeps moving and lifts', async () => {
		const page = await openFixture('EditableListFixture', { touch: true });
		const errors: string[] = [];
		page.raw.on('pageerror', (error) => errors.push(error.message));
		try {
			const grip = await page.rect('.t-rep-row:nth-of-type(2) .t-grip');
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

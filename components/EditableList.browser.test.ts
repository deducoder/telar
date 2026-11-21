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

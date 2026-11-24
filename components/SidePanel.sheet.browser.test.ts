import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;

for (const theme of ['light', 'dark'] as const) {
	describe(`the decisions of a detail sheet (${theme})`, () => {
		it('puts two decisions at the end of the content in two columns, the secondary at the left, inside what scrolls', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const secondary = await page.rect('.t-sidepanel-acts > .t-btn--secondary');
				const primary = await page.rect('.t-sidepanel-acts > .t-btn--primary');
				const body = await page.rect('.t-sheet .body');
				expect(Math.round(secondary.top)).toBe(Math.round(primary.top));
				expect(secondary.right).toBeLessThan(primary.left);
				expect(Math.round(secondary.width)).toBe(Math.round(primary.width));
				// 8 between the columns, and the two fill the 16 margins of the sheet.
				expect(Math.round(primary.left - secondary.right)).toBe(8);
				expect(Math.round(secondary.left - body.left)).toBe(16);
				expect(Math.round(body.right - primary.right)).toBe(16);
				// They live in the body that scrolls, after the content: nothing is fixed at the bottom of the sheet.
				expect(await page.evaluate(() => !!document.querySelector('.t-sheet .body > .t-sidepanel-acts'))).toBe(true);
				expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.lastElementChild!.classList.contains('t-sidepanel-acts'))).toBe(true);
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet > .t-btn, .t-sheet > form > .t-btn').length)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('puts a single decision at the end of the content across the whole width', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { acts: 'one' } });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const only = await page.rect('.t-sidepanel-acts > .t-btn');
				const body = await page.rect('.t-sheet .body');
				expect(Math.round(only.width)).toBe(Math.round(body.width - 32));
				expect(Math.round(only.left - body.left)).toBe(16);
			} finally {
				await page.close();
			}
		});

		it('ends the content with no buttons when there are no decisions', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { acts: 'none' } });
			try {
				await page.raw.waitForSelector('.t-sheet .body');
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet .t-btn, .t-sheet .t-sidepanel-acts').length)).toBe(0);
				expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.lastElementChild!.textContent)).toBe('Body');
			} finally {
				await page.close();
			}
		});

		it('scrolls the decisions with a long content: they are below the fold first and in view at the end, and the sheet expands like any sheet', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { lines: '40' } });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const sheet = await page.rect('.t-sheet');
				const before = await page.rect('.t-sidepanel-acts > .t-btn--primary');
				expect(before.top).toBeGreaterThan(sheet.bottom);
				// Pulling the head up expands it, as any sheet; the decisions are still after the content.
				const head = await page.rect('.t-sheet .t-sheet-head h4');
				const x = head.left + head.width / 2;
				await page.swipe({ x, y: head.top + 4 }, { x, y: head.top - 140 });
				await page.raw.waitForFunction(() => {
					const el = document.querySelector('.t-sheet')!;
					return el.classList.contains('t-sheet--full') && el.getAnimations().length === 0 && Math.abs(el.getBoundingClientRect().top - 24) < 1;
				});
				await page.evaluate(() => (document.querySelector('.t-sheet .body')!.scrollTop = 99999));
				const full = await page.rect('.t-sheet');
				const after = await page.rect('.t-sidepanel-acts > .t-btn--primary');
				expect(after.bottom).toBeLessThanOrEqual(full.bottom);
				expect(after.top).toBeGreaterThan(full.top);
				// What the sheet itself puts at the bottom of the screen is its own margin, not a button.
				expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop)).toBeGreaterThan(0);
			} finally {
				await page.close();
			}
		});
	});
}

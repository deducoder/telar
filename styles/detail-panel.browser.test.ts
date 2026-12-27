import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const wide = { width: 1440, height: 900 } as const;

for (const theme of behaviorThemes) {
	describe(`a detail beside the page, with the classes alone (${theme})`, () => {
		it.each([[1440, 400, '24px', '32px'], [1024, 360, '20px', '28px']])('at %s measures %s, with its title in one line of %s/%s', async (width, panel, fontSize, lineHeight) => {
			const page = await openFixture('DetailCssFixture', { theme, width, height: 900 });
			try {
				expect(Math.round((await page.rect('.t-sidepanel')).width)).toBe(panel);
				expect(await page.style('.t-sidepanel-head h2', ['fontSize', 'lineHeight'])).toEqual({ fontSize, lineHeight });
				expect(Math.round((await page.rect('.t-sidepanel-head h2')).height)).toBe(parseFloat(lineHeight));
			} finally {
				await page.close();
			}
		});

		it('has its status under the title with no fill, and its decisions in two equal columns at the bottom', async () => {
			const page = await openFixture('DetailCssFixture', { ...wide, theme });
			try {
				const [panel, head, badge] = [await page.rect('.t-sidepanel'), await page.rect('.t-sidepanel-head'), await page.rect('.t-sidepanel > .t-badge')];
				expect(badge.top - head.bottom).toBeLessThanOrEqual(12);
				expect(badge.top).toBeGreaterThanOrEqual(head.bottom - 8);
				expect(badge.left - panel.left).toBeCloseTo(24, 0);
				expect((await page.style('.t-sidepanel > .t-badge', ['backgroundColor'])).backgroundColor).toBe('rgba(0, 0, 0, 0)');
				const [first, last] = [await page.rect('.t-sidepanel-acts > .t-btn:first-child'), await page.rect('.t-sidepanel-acts > .t-btn:last-child')];
				expect(Math.round(first.width)).toBe(Math.round(last.width));
				expect(Math.round(first.top)).toBe(Math.round(last.top));
				expect(Math.round(panel.bottom - last.bottom)).toBe(24);
			} finally {
				await page.close();
			}
		});
	});

	describe(`a detail in a dialog, with the classes alone (${theme})`, () => {
		it('measures 560 with its content at the left, and its decisions at the bottom right, each as wide as its text', async () => {
			const page = await openFixture('DetailCssFixture', { ...wide, theme, props: { view: 'dialog' } });
			try {
				const dialog = await page.rect('.t-dialog--view');
				expect(Math.round(dialog.width)).toBe(560);
				expect(await page.style('.t-dialog--view', ['textAlign'])).toEqual({ textAlign: 'left' });
				const [first, last] = [await page.rect('.t-sidepanel-acts > .t-btn:first-child'), await page.rect('.t-sidepanel-acts > .t-btn:last-child')];
				expect(Math.round(dialog.right - last.right)).toBe(24);
				expect(Math.round(dialog.bottom - last.bottom)).toBe(24);
				expect(first.width).toBeLessThan(200);
				expect(first.right).toBeLessThan(last.left);
			} finally {
				await page.close();
			}
		});

		it('keeps a decision that does not fit in its row inside, whole in two lines', async () => {
			const page = await openFixture('DetailCssFixture', { ...wide, theme, props: { view: 'dialog', over: '1' } });
			try {
				const [row, long, short] = [await page.rect('.t-sidepanel-acts'), await page.rect('.t-sidepanel-acts > .t-btn:first-child'), await page.rect('.t-sidepanel-acts > .t-btn:last-child')];
				expect(long.left).toBeGreaterThanOrEqual(row.left);
				expect(long.right).toBeLessThanOrEqual(row.right);
				const lines = await page.raw.locator('.t-sidepanel-acts > .t-btn:first-child').evaluate((one) => {
					const text = document.createRange();
					text.selectNodeContents(one);
					return new Set([...text.getClientRects()].map((line) => Math.round(line.top))).size;
				});
				expect(lines).toBe(2);
				expect(short.width).toBeLessThan(200);
				expect(Math.round(short.right)).toBe(Math.round(row.right));
			} finally {
				await page.close();
			}
		});
	});
}

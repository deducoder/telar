import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of ['light', 'dark']) {
	describe(`SidePanel (${theme})`, () => {
		it('measures 400 at 1440, in the page flow and the height of the navigation, and folds the navigation', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900 });
			try {
				const panel = await page.rect('.t-sidepanel');
				const nav = await page.rect('.t-sidenav');
				expect(Math.round(panel.width)).toBe(400);
				expect(Math.round(panel.height)).toBe(Math.round(nav.height));
				expect(Math.round(panel.top)).toBe(Math.round(nav.top));
				expect(await page.style('.t-sidepanel', ['position'])).toEqual({ position: 'static' });
				expect(Math.round(nav.width)).toBe(72);
			} finally {
				await page.close();
			}
		});

		it('measures 360 at 1024 and keeps the board wide enough', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1024, height: 800 });
			try {
				expect(Math.round((await page.rect('.t-sidepanel')).width)).toBe(360);
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1024);
			} finally {
				await page.close();
			}
		});

		it('draws the title at 20/28 on one line at 400 and at 360, as the canvas rule does', async () => {
			const wide = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900, props: { long: '1' } });
			const narrow = await openFixture('SidePanelFixture', { theme, width: 1024, height: 800, props: { long: '1' } });
			try {
				// The container query of the canvas measures the content of the panel (400 less 48 of padding), so 380 is never reached.
				expect(await wide.style('.t-sidepanel-head h2', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '20px', lineHeight: '28px' });
				expect(await narrow.style('.t-sidepanel-head h2', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '20px', lineHeight: '28px' });
				expect(Math.round((await wide.rect('.t-sidepanel-head h2')).height)).toBe(28);
				expect(Math.round((await narrow.rect('.t-sidepanel-head h2')).height)).toBe(28);
			} finally {
				await wide.close();
				await narrow.close();
			}
		});

		it('puts the actions in two columns of the same width at the bottom', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900 });
			try {
				const first = await page.rect('.t-sidepanel-acts > .t-btn:first-child');
				const last = await page.rect('.t-sidepanel-acts > .t-btn:last-child');
				const panel = await page.rect('.t-sidepanel');
				expect(Math.round(first.width)).toBe(Math.round(last.width));
				expect(Math.round(first.top)).toBe(Math.round(last.top));
				expect(Math.round(panel.bottom - last.bottom)).toBe(24);
			} finally {
				await page.close();
			}
		});

		it('opens the same content in a sheet below 1024', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 800, height: 900 });
			try {
				expect(await page.evaluate(() => document.querySelector('.t-sidepanel') === null)).toBe(true);
				expect(await page.evaluate(() => document.querySelector('.t-sheet')?.textContent?.includes('Request 9QW2'))).toBe(true);
			} finally {
				await page.close();
			}
		});
	});
}

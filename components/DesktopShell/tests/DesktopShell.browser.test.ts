import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`DesktopShell (${theme})`, () => {
		it('leaves 16 of page margin and 24 between the navigation and the main block', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900 });
			try {
				const nav = await page.rect('.t-desk > .t-sidenav');
				const main = await page.rect('.t-desk-main');
				expect(Math.round(nav.left)).toBe(16);
				expect(Math.round(nav.top)).toBe(16);
				expect(Math.round(900 - nav.bottom)).toBe(16);
				expect(Math.round(main.left - nav.right)).toBe(24);
				expect(Math.round(1440 - main.right)).toBe(16);
			} finally {
				await page.close();
			}
		});

		it('adds 24 between the main block and the side panel and keeps everything in the page flow', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900, props: { panel: '1' } });
			try {
				const main = await page.rect('.t-desk-main');
				const side = await page.rect('.t-sidepanel');
				expect(Math.round(side.left - main.right)).toBe(24);
				expect(Math.round(1440 - side.right)).toBe(16);
				expect(await page.style('.t-sidepanel', ['position'])).toEqual({ position: 'static' });
				expect(await page.style('.t-desk-main', ['position'])).toEqual({ position: 'static' });
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
			} finally {
				await page.close();
			}
		});

		it('draws the title as a 32/40 title with the actions at the end of the same line', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900 });
			try {
				expect(await page.style('.t-desk-main > .t-appbar h1', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '32px', lineHeight: '40px' });
				const title = await page.rect('.t-desk-main > .t-appbar h1');
				const action = await page.rect('.t-appbar-acts > .t-btn');
				expect(Math.round(action.right)).toBe(Math.round((await page.rect('.t-desk-main')).right));
				expect(action.left).toBeGreaterThan(title.left);
				expect(Math.abs(action.top + action.height / 2 - (title.top + title.height / 2))).toBeLessThan(2);
			} finally {
				await page.close();
			}
		});

		it('puts the back arrow at the left of the title, 12 apart and on its line', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900, props: { back: '1' } });
			try {
				const arrow = await page.rect('.t-appbar-back a.t-iconbtn');
				const title = await page.rect('.t-desk-main > .t-appbar h1');
				expect(Math.round(arrow.left)).toBe(Math.round((await page.rect('.t-desk-main > .t-appbar')).left));
				expect(Math.round(title.left - arrow.right)).toBe(12);
				expect(Math.abs(arrow.top + arrow.height / 2 - (title.top + title.height / 2))).toBeLessThan(2);
			} finally {
				await page.close();
			}
		});

		it('takes the back arrow to the page it came from, as a link that needs no script', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900, props: { back: '1' } });
			try {
				expect(await page.attribute('.t-appbar-back a.t-iconbtn', 'href')).toBe('#origen');
				await page.raw.click('.t-appbar-back a.t-iconbtn');
				expect(await page.evaluate<string>('location.hash')).toBe('#origen');
			} finally {
				await page.close();
			}
		});
	});
}

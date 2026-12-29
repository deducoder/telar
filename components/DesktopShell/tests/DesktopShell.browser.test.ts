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

		it('draws the title as a 24/32 title with the actions at the end of the same line', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900 });
			try {
				expect(await page.style('.t-desk-main > .t-appbar h1', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '24px', lineHeight: '32px' });
				const title = await page.rect('.t-desk-main > .t-appbar h1');
				const action = await page.rect('.t-appbar-acts > .t-btn');
				expect(Math.round(action.right)).toBe(Math.round((await page.rect('.t-desk-main')).right));
				expect(action.left).toBeGreaterThan(title.left);
				expect(Math.abs(action.top + action.height / 2 - (title.top + title.height / 2))).toBeLessThan(2);
			} finally {
				await page.close();
			}
		});

		it('writes the way back over the title, at its edge', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900, props: { back: '1' } });
			try {
				const arrow = await page.rect('.t-appbar-from');
				const title = await page.rect('.t-desk-main > .t-appbar h1');
				expect(Math.round(arrow.left)).toBe(Math.round((await page.rect('.t-desk-main > .t-appbar')).left));
				expect([Math.round(title.left - arrow.left), Math.round(title.top - arrow.bottom)]).toEqual([0, 0]);
			} finally {
				await page.close();
			}
		});

		it('takes the way back to the page it came from, as a link that needs no script', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900, props: { back: '1' } });
			try {
				expect(await page.attribute('.t-appbar-from', 'href')).toBe('#origen');
				await page.raw.click('.t-appbar-from');
				expect(await page.evaluate<string>('location.hash')).toBe('#origen');
			} finally {
				await page.close();
			}
		});

		it('scrolls its main block under the line of a sticky head, with the navigation still', async () => {
			const page = await openFixture('DesktopShellFixture', { theme, width: 1440, height: 900, reducedMotion: true, props: { back: '1', long: '1' } });
			try {
				const places = async () => [await page.rect('.t-sidenav'), await page.rect('.t-appbar-acts'), await page.rect('.t-appbar-from')];
				const before = await places();
				expect(await page.style('.t-desk-main', ['overflowY'])).toEqual({ overflowY: 'auto' });
				expect(await page.raw.locator('.t-appbar-title').innerText()).toMatch(/Page title\s+New\s+One line/);
				await page.evaluate(() => document.querySelector('.t-desk-main')!.scrollTo(0, 600));
				await page.settled();
				expect(await places()).toEqual(before);
				expect((await page.rect('#content')).height).toBe(2000);
				expect(await page.raw.locator('.t-appbar-name').isVisible()).toBe(true);
				expect(await page.evaluate(() => [document.scrollingElement!.scrollTop, document.documentElement.scrollHeight])).toEqual([0, 900]);
			} finally {
				await page.close();
			}
		});
	});
}

describe('the change of page of DesktopShell', () => {
	it('names only one of the loose buttons of its head: a name said twice leaves the page with no transition', async () => {
		const page = await openFixture('DesktopShellFixture', { width: 1440, height: 900, props: { two: 'yes' } });
		try {
			const named = await page.raw.evaluate(() => {
				document.documentElement.dataset.tChange = 'fade';
				return [...document.querySelectorAll('.t-appbar-acts > *')].map((one) => getComputedStyle(one).getPropertyValue('view-transition-name'));
			});
			expect(named).toEqual(['t-headpill', 'none']);
		} finally {
			await page.close();
		}
	});
});

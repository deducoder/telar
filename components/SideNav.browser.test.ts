import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const ROWS = '.t-sidenav-id > button, .t-sidenav > a';

for (const theme of ['light', 'dark']) {
	describe(`SideNav (${theme})`, () => {
		it('measures 248 open and 72 collapsed, in the height of its column', async () => {
			const open = await openFixture('SideNavFixture', { theme, width: 1440, height: 900, props: { collapsed: '0' } });
			const closed = await openFixture('SideNavFixture', { theme, width: 1440, height: 900, props: { collapsed: '1' } });
			try {
				expect(Math.round((await open.rect('.t-sidenav')).width)).toBe(248);
				expect(Math.round((await closed.rect('.t-sidenav')).width)).toBe(72);
			} finally {
				await open.close();
				await closed.close();
			}
		});

		it('keeps every icon and the account in the same place when it folds', async () => {
			const open = await openFixture('SideNavFixture', { theme, width: 1440, height: 900, props: { collapsed: '0' } });
			const closed = await openFixture('SideNavFixture', { theme, width: 1440, height: 900, props: { collapsed: '1' } });
			try {
				const icons = (page: typeof open) =>
					page.evaluate(() =>
						Array.from(document.querySelectorAll('.t-sidenav-id > button svg, .t-sidenav > a > svg')).map((svg) => {
							const r = svg.getBoundingClientRect();
							return [Math.round(r.left), Math.round(r.top)];
						})
					);
				const groups = (page: typeof open) =>
					page.evaluate(() => Array.from(document.querySelectorAll('.t-sidenav-group')).map((g) => Math.round(g.getBoundingClientRect().top)));
				expect(await icons(closed)).toEqual(await icons(open));
				expect(await groups(closed)).toEqual(await groups(open));
				expect(Math.round((await closed.rect('.t-sidenav-end')).bottom)).toBe(Math.round((await open.rect('.t-sidenav-end')).bottom));
			} finally {
				await open.close();
				await closed.close();
			}
		});

		it('hides only the text when collapsed and turns a group name into a line', async () => {
			const page = await openFixture('SideNavFixture', { theme, width: 1440, height: 900, props: { collapsed: '1' } });
			try {
				expect(await page.style('.t-sidenav a > span', ['display'])).toEqual({ display: 'none' });
				expect(await page.style('.t-sidenav-id > span', ['display'])).toEqual({ display: 'none' });
				const line = await page.evaluate(() => {
					const after = getComputedStyle(document.querySelector('.t-sidenav-group')!, '::after');
					return { width: after.width, height: after.height };
				});
				expect(line).toEqual({ width: '24px', height: '1px' });
			} finally {
				await page.close();
			}
		});

		it('moves a count to a small accent mark over its icon when collapsed', async () => {
			const page = await openFixture('SideNavFixture', { theme, width: 1440, height: 900, props: { collapsed: '1' } });
			try {
				const badge = await page.rect('.t-badge');
				const icon = await page.rect('.t-sidenav a[aria-current] svg');
				expect(badge.height).toBeLessThanOrEqual(18);
				expect(badge.left).toBeGreaterThanOrEqual(icon.left);
				expect(badge.left).toBeLessThan(icon.right);
				expect(badge.top).toBeLessThan(icon.top + icon.height / 2);
				expect(await page.style('.t-badge', ['position'])).toEqual({ position: 'absolute' });
								expect((await page.style('.t-badge', ['backgroundColor'])).backgroundColor).not.toBe((await page.style('.t-sidenav', ['backgroundColor'])).backgroundColor);
			} finally {
				await page.close();
			}
		});

		it('changes its width with a transition, and with none under reduced motion', async () => {
			const normal = await openFixture('SideNavFixture', { theme, width: 1440, height: 900 });
			const calm = await openFixture('SideNavFixture', { theme, width: 1440, height: 900, reducedMotion: true });
			try {
				expect((await normal.style('.t-sidenav', ['transitionProperty'])).transitionProperty).toBe('width');
				expect((await calm.style('.t-sidenav', ['transitionProperty'])).transitionProperty).toBe('none');
			} finally {
				await normal.close();
				await calm.close();
			}
		});

		it('is open from 1280 and collapsed from 1024 to 1279 when no choice was kept', async () => {
			const wide = await openFixture('SideNavFixture', { theme, width: 1280, height: 800 });
			const narrow = await openFixture('SideNavFixture', { theme, width: 1279, height: 800 });
			try {
				expect(Math.round((await wide.rect('.t-sidenav')).width)).toBe(248);
				expect(Math.round((await narrow.rect('.t-sidenav')).width)).toBe(72);
			} finally {
				await wide.close();
				await narrow.close();
			}
		});
	});
}

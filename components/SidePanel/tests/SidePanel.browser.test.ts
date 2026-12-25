import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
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

		it('draws the title at 24/32 at 400 and at 20/28 at 360, on one line', async () => {
			const wide = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900, props: { long: '1' } });
			const narrow = await openFixture('SidePanelFixture', { theme, width: 1024, height: 800, props: { long: '1' } });
			try {
				// The container query measures the content of the panel (352 and 312): it breaks at 340, between the two.
				expect(await wide.style('.t-sidepanel-head h2', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '24px', lineHeight: '32px' });
				expect(await narrow.style('.t-sidepanel-head h2', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '20px', lineHeight: '28px' });
				expect(Math.round((await wide.rect('.t-sidepanel-head h2')).height)).toBe(32);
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

describe('the status of a detail view', () => {
	for (const theme of behaviorThemes) {
		it(`goes under the title with its symbol and its name, in its tone and with no fill (${theme})`, async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900 });
			try {
				const [head, badge, panel, fill] = await Promise.all([page.rect('.t-sidepanel-head'), page.rect('.t-sidepanel > .t-badge'), page.rect('.t-sidepanel'), page.style('.t-sidepanel > .t-badge', ['backgroundColor', 'color'])]);
				expect(badge.top - head.bottom, 'close under the head').toBeLessThanOrEqual(12);
				expect(badge.top).toBeGreaterThanOrEqual(head.bottom - 8);
				expect(badge.left - panel.left, 'at the left of the title').toBeCloseTo(24, 0);
				expect(fill.backgroundColor).toBe('rgba(0, 0, 0, 0)');
				expect(await page.evaluate<string>(`document.querySelector('.t-sidepanel > .t-badge').textContent.trim()`)).toBe('Needs attention');
			} finally {
				await page.close();
			}
		});
	}
});

describe('what an open SidePanel of the fixed form says while developing', () => {
	const said = ['SidePanel: `title` is deprecated', 'SidePanel: the sheet', 'SidePanel: the centered dialog'];

	async function open(width: number) {
		const told: string[] = [];
		const page = await openFixture('SidePanelFixture', { width, height: 800, prepare: async (raw) => void raw.on('console', (message) => message.type() === 'warning' && said.some((start) => message.text().startsWith(start)) && told.push(message.text().split(' is deprecated')[0])) });
		return { page, told };
	}

	it.each([
		[1023, '.t-sheet', 'SidePanel: the sheet it draws below 1024 with `title`'],
		[1024, 'aside.t-sidepanel', 'SidePanel: `title`']
	])('speaks at %s only of what it draws', async (width, drawn, told) => {
		const fixture = await open(width);
		try {
			await fixture.page.raw.locator(drawn).waitFor();
			await expect.poll(() => fixture.told).toEqual([told]);
		} finally {
			await fixture.page.close();
		}
	});

	it('says each once when the window changes of width with the detail open', async () => {
		const { page, told } = await open(1440);
		try {
			for (const width of [1023, 1024, 390, 1440]) {
				await page.raw.setViewportSize({ width, height: 800 });
				await page.raw.locator(width < 1024 ? '.t-sheet' : 'aside.t-sidepanel').waitFor();
			}
			await expect.poll(() => told).toEqual(['SidePanel: `title`', 'SidePanel: the sheet it draws below 1024 with `title`']);
		} finally {
			await page.close();
		}
	});
});

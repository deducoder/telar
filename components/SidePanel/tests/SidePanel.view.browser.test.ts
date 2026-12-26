import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`SidePanel view dialog (${theme})`, () => {
		it('is a centered dialog of 560 over a veil, with the content aligned left', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900, props: { view: 'dialog' } });
			try {
				const box = await page.rect('.t-dialog--view');
				expect(Math.round(box.width)).toBe(560);
				expect(Math.abs(box.left + box.width / 2 - 720)).toBeLessThan(2);
				expect(Math.abs(box.top + box.height / 2 - 450)).toBeLessThan(2);
				expect(await page.style('.t-dialog--view', ['textAlign'])).toEqual({ textAlign: 'left' });
				const veil = await page.rect('.t-veil');
				expect(Math.round(veil.width)).toBe(1440);
				expect(Math.round(veil.height)).toBe(900);
			} finally {
				await page.close();
			}
		});

		it('puts the actions at the bottom right, each as wide as its text', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900, props: { view: 'dialog' } });
			try {
				const dialog = await page.rect('.t-dialog--view');
				const last = await page.rect('.t-sidepanel-acts > .t-btn:last-child');
				const first = await page.rect('.t-sidepanel-acts > .t-btn:first-child');
				expect(Math.round(dialog.right - last.right)).toBe(24);
				expect(Math.round(dialog.bottom - last.bottom)).toBe(24);
				expect(first.width).toBeLessThan(200);
				expect(first.right).toBeLessThan(last.left);
			} finally {
				await page.close();
			}
		});

		it('keeps an answer that does not fit in its row inside, whole in two lines', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900, props: { view: 'dialog', labels: 'over' } });
			try {
				const row = await page.rect('.t-sidepanel-acts');
				const [long, short] = [await page.rect('.t-sidepanel-acts > .t-btn:first-child'), await page.rect('.t-sidepanel-acts > .t-btn:last-child')];
				expect(long.left).toBeGreaterThanOrEqual(row.left);
				expect(long.right).toBeLessThanOrEqual(row.right);
				const lines = await page.raw.locator('.t-sidepanel-acts > .t-btn:first-child').evaluate((one) => {
					const text = document.createRange();
					text.selectNodeContents(one);
					return new Set([...text.getClientRects()].map((line) => Math.round(line.top))).size;
				});
				expect(lines).toBe(2);
				// The one that fits is still as wide as its text, at the right
				expect(short.width).toBeLessThan(200);
				expect(Math.round(short.right)).toBe(Math.round(row.right));
			} finally {
				await page.close();
			}
		});

		it('leaves the navigation as it was: the dialog does not take the place of a panel', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900, props: { view: 'dialog' } });
			try {
				expect(Math.round((await page.rect('.t-sidenav')).width)).toBe(248);
			} finally {
				await page.close();
			}
		});

		it('turns the panel into the dialog and back with the button beside close', async () => {
			const page = await openFixture('SidePanelFixture', { theme, width: 1440, height: 900 });
			try {
				await page.raw.click('[aria-label="View in dialog"]');
				await page.raw.waitForSelector('.t-dialog--view');
				expect(await page.evaluate(() => document.querySelector('.t-sidepanel') === null)).toBe(true);
				const view = await page.rect('.t-dialog--view [aria-label="View in panel"]');
				const close = await page.rect('.t-dialog--view [aria-label="Close"]');
				expect(Math.round(close.left - view.right)).toBeLessThanOrEqual(4);
				await page.raw.click('[aria-label="View in panel"]');
				await page.raw.waitForSelector('.t-sidepanel');
			} finally {
				await page.close();
			}
		});
	});
}

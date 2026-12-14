import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
// The tablet of 15c Desktop screens is 768 wide: above 600 and below the 1024 of the desktop.
const tablet = { width: 768, height: 1024, touch: true } as const;

/** What the head of the sheet holds, left to right, by the name a screen reader reads. */
const head = (page: Awaited<ReturnType<typeof openFixture>>) =>
	page.evaluate(() => [...document.querySelectorAll('.t-sheet .t-sheet-head button')].map((button) => button.getAttribute('aria-label')));

for (const theme of behaviorThemes) {
	describe(`the head of a detail sheet (${theme})`, () => {
		it('on a phone has close at the left and the title and the time in the middle, with no check, no menu and nothing at the right', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sheet-head');
				expect(await head(page)).toEqual(['Close']);
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet .t-iconbtn--primary, .t-sheet [aria-label="Options"], .t-sheet [aria-label="View in dialog"]').length)).toBe(0);
				const sheet = await page.rect('.t-sheet');
				const close = await page.rect('.t-sheet .t-sheet-head button');
				const title = await page.rect('.t-sheet .t-sheet-head h4');
				const time = await page.rect('.t-sheet .t-sheet-head h4 + span');
				expect(close.left - sheet.left).toBeLessThan(24);
				expect(Math.abs(title.left + title.width / 2 - (sheet.left + sheet.width / 2))).toBeLessThan(2);
				expect(Math.abs(time.left + time.width / 2 - (sheet.left + sheet.width / 2))).toBeLessThan(2);
				expect(await page.evaluate(() => document.querySelector('.t-sheet .t-sheet-head h4')!.textContent)).toBe('Request 9QW2');
				expect(await page.evaluate(() => document.querySelector('.t-sheet .t-sheet-head h4')!.nextElementSibling!.textContent!.trim())).toBe('Needs attention· 10:43');
			} finally {
				await page.close();
			}
		});

		it('on a tablet has the view mode at the right, and only that', async () => {
			const page = await openFixture('SidePanelFixture', { ...tablet, theme });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sheet-head');
				expect(await head(page)).toEqual(['Close', 'View in dialog']);
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet .t-iconbtn--primary, .t-sheet [aria-label="Options"]').length)).toBe(0);
				const sheet = await page.rect('.t-sheet');
				const view = await page.rect('.t-sheet [aria-label="View in dialog"]');
				expect(sheet.right - view.right).toBeLessThan(24);
			} finally {
				await page.close();
			}
		});

		it('on a tablet turns the sheet into the centered dialog of 560 with the view button', async () => {
			const page = await openFixture('SidePanelFixture', { ...tablet, theme });
			try {
				await page.raw.click('.t-sheet [aria-label="View in dialog"]');
				await page.raw.waitForSelector('.t-dialog--view');
				await page.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
				const box = await page.rect('.t-dialog--view');
				expect(Math.round(box.width)).toBe(560);
				expect(Math.abs(box.left + box.width / 2 - 384)).toBeLessThan(2);
				expect(Math.abs(box.top + box.height / 2 - 512)).toBeLessThan(2);
				await page.raw.click('.t-dialog--view [aria-label="View in panel"]');
				await page.raw.waitForSelector('.t-sheet');
			} finally {
				await page.close();
			}
		});
	});
}

describe('the head of the detail on a desktop', () => {
	it('keeps the options button in the panel', async () => {
		const page = await openFixture('SidePanelFixture', { width: 1440, height: 900 });
		try {
			expect(await page.evaluate(() => [...document.querySelectorAll('.t-sidepanel-head button')].map((button) => button.getAttribute('aria-label')))).toEqual(['Options', 'View in dialog', 'Close']);
		} finally {
			await page.close();
		}
	});
});

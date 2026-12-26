import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** What has the focus: a control by its id, or a day. */
const focused = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const at = document.activeElement as HTMLInputElement;
		return at.dataset.day ?? `${at.localName}${at.id && `#${at.id}`}${at.type === 'date' ? ' date' : ''}`;
	});
const open = async (page: FixturePage, field: string) => {
	await page.raw.waitForSelector(`button#${field}[aria-expanded="true"]`, { timeout: 3000 });
	await page.raw.waitForFunction(() => !!(document.activeElement as HTMLElement).dataset.day);
};

describe('the field of the browser under a DatePicker, on a computer', () => {
	it.each([['mouse'], ['keyboard']])('never takes the focus of a section that starts with it, opened with the %s', async (by) => {
		const page = await openFixture('SheetDateFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			if (by === 'mouse') await page.raw.click('#open-section');
			else {
				await page.raw.locator('#open-section').focus();
				await page.raw.keyboard.press('Enter');
			}
			await page.raw.waitForSelector('button#inside');
			await still(page.raw, '.t-sheet');
			expect(await focused(page)).toBe('button#inside');
			await page.raw.click('button#inside');
			await open(page, 'inside');
		} finally {
			await page.close();
		}
	});

	it('gives the focus to the button when a native dialog had left it there, and the keys do not change its day', async () => {
		const page = await openFixture('DateDialogFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector('button#day');
			expect(await focused(page)).toBe('button#day');
			await page.raw.keyboard.press('ArrowUp');
			expect(await page.raw.textContent('#value')).toBe('2026-12-22');
			await page.raw.click('button#day');
			await open(page, 'day');
			expect(await page.raw.evaluate(() => {
				document.querySelector<HTMLInputElement>('input[type="date"]')!.focus();
				return document.activeElement!.localName;
			})).toBe('button');
		} finally {
			await page.close();
		}
	});
});

describe('Tab from the calendar of a DatePicker that ends a sheet', () => {
	it('goes on inside the sheet, and back it reaches the field and not a day', async () => {
		const page = await openFixture('SheetDateFixture', { width: 1280, height: 800, props: { lines: '0' } });
		const inside = () => page.raw.evaluate(() => !!document.activeElement!.closest('.t-sheet'));
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			await page.raw.click('button#day');
			await open(page, 'day');
			await page.raw.keyboard.press('Tab');
			expect(await inside()).toBe(true);
			await page.raw.waitForSelector('button#day[aria-expanded="false"]');
			await page.raw.waitForFunction(() => !document.querySelector('.t-cal'));
			expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'))).toBe('Close');
			await page.raw.keyboard.press('Shift+Tab');
			expect(await focused(page)).toBe('button#day');
		} finally {
			await page.close();
		}
	});
});

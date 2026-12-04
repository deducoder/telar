import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

const settle = (page: Page) =>
	page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));
const title = (page: Page) => page.raw.locator('.t-sheet-head h4').textContent();
const goes = (page: Page, to: string) => page.raw.waitForFunction((now) => document.querySelector('.t-sheet-head h4')?.textContent === now, to);
const rootBody = '.t-sheet > .body';

describe('the sheet while a section shows', () => {
	it('keeps its own content mounted, what was typed in it and how far it was scrolled, and gives the focus back to what opened the section', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await page.raw.fill('#name', 'Ana');
			await page.raw.evaluate((sel) => {
				(document.querySelector('#name') as HTMLElement & { __mark?: number }).__mark = 7;
				document.querySelector<HTMLElement>('#open-one')!.focus({ preventScroll: true });
				document.querySelector(sel)!.scrollTop = 240;
			}, rootBody);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#open-one')!.click());
			await goes(page, 'One');
			await settle(page);
			expect(await page.raw.locator(rootBody).evaluate((el) => getComputedStyle(el).display)).toBe('none');
			expect(await page.raw.evaluate(() => document.querySelector('#name') !== null)).toBe(true);
			expect(await page.raw.evaluate(() => document.activeElement?.closest('.body') === document.querySelector('.t-sheet > form > .body, .t-sheet > .body:not([style*="none"])'))).toBe(true);
			await page.raw.getByRole('button', { name: 'Back' }).click();
			await goes(page, 'Item');
			await settle(page);
			expect(await page.raw.inputValue('#name')).toBe('Ana');
			expect(await page.raw.evaluate(() => (document.querySelector('#name') as HTMLElement & { __mark?: number }).__mark)).toBe(7);
			expect(await page.raw.locator(rootBody).evaluate((el) => el.scrollTop)).toBe(240);
			expect(await page.raw.evaluate(() => document.activeElement?.id)).toBe('open-one');
		} finally {
			await page.close();
		}
	});

	it('keeps the sheet under a second section as it keeps the root: the first section keeps what was typed while the second shows', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await page.raw.click('#open-one');
			await goes(page, 'One');
			await page.raw.fill('#note', 'Nota');
			await page.raw.click('#open-two');
			await goes(page, 'Two');
			await page.raw.getByRole('button', { name: 'Back' }).click();
			await goes(page, 'One');
			expect(await page.raw.inputValue('#note')).toBe('Nota');
		} finally {
			await page.close();
		}
	});

	it('gives the focus back to the control of the first section that opened the second', async () => {
		const page = await openFixture('SheetKeepFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await page.raw.click('#open-one');
			await goes(page, 'One');
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#open-two')!.focus({ preventScroll: true }));
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#open-two')!.click());
			await goes(page, 'Two');
			await page.raw.getByRole('button', { name: 'Back' }).click();
			await goes(page, 'One');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'open-two');
		} finally {
			await page.close();
		}
	});
});

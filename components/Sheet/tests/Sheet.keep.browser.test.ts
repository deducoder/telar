import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { answers } from '../../../tests/browser/product';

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
			expect(await page.raw.locator(rootBody).first().evaluate((el) => getComputedStyle(el).display)).toBe('none');
			expect(await page.raw.evaluate(() => document.querySelector('#name') !== null)).toBe(true);
			expect(await page.raw.evaluate(() => document.activeElement?.closest('.body') === document.querySelector('.t-sheet > .body:not([style*="none"])'))).toBe(true);
			await page.raw.getByRole('button', { name: 'Back' }).click();
			await goes(page, 'Item');
			await settle(page);
			expect(await page.raw.inputValue('#name')).toBe('Ana');
			expect(await page.raw.evaluate(() => (document.querySelector('#name') as HTMLElement & { __mark?: number }).__mark)).toBe(7);
			expect(await page.raw.locator(rootBody).first().evaluate((el) => el.scrollTop)).toBe(240);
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

describe('the focus of a section opened without the keyboard (TELAR-460)', () => {
	const ring = (page: Page) =>
		page.raw.evaluate(() => {
			const active = document.activeElement as HTMLElement;
			const style = getComputedStyle(active);
			// A row draws its ring inside it, as a shadow; a button draws it as an outline
			return { id: active.id, ring: (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) || style.boxShadow !== 'none' };
		});

	it('focuses the first row of a section opened from code with no ring, and the ring shows with the first key', async () => {
		const page = await openFixture('SectionFocusFixture', { ...phone, props: { load: 'yes' } });
		try {
			await settle(page);
			await answers(page);
			await goes(page, 'Avisos');
			await settle(page);
			await page.raw.waitForFunction(() => document.activeElement?.id === 'first');
			expect(await ring(page)).toEqual({ id: 'first', ring: false });
			await page.raw.keyboard.press('Shift');
			expect(await ring(page)).toEqual({ id: 'first', ring: true });
		} finally {
			await page.close();
		}
	});

	it('shows the ring from the start on a section opened with the keyboard', async () => {
		const page = await openFixture('SectionFocusFixture', { width: 360, height: 760 });
		try {
			await page.raw.click('#open');
			await settle(page);
			await page.raw.focus('#open-section');
			await page.raw.keyboard.press('Enter');
			await goes(page, 'Avisos');
			await settle(page);
			await page.raw.waitForFunction(() => document.activeElement?.id === 'first');
			expect(await ring(page)).toEqual({ id: 'first', ring: true });
		} finally {
			await page.close();
		}
	});
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { touch: true, width: 360, height: 760 } as const;

describe('a layer written by the page, not inside another layer', () => {
	it('stays where it was written, so its fields stay in the form around it', async () => {
		const page = await openFixture('LayerFormFixture', phone);
		try {
			await page.raw.waitForSelector('.t-sheet');
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet')!.closest('form')?.id)).toBe('page-form');
			expect(await page.raw.evaluate(() => new FormData(document.querySelector<HTMLFormElement>('#page-form')!).get('note'))).toBe('uno');
		} finally {
			await page.close();
		}
	});
});

describe('a layer opened inside another layer', () => {
	it('sits above the dialog it was opened from and answers to a finger', async () => {
		const page = await openFixture('DialogSheetFixture', phone);
		try {
			await page.raw.locator('#open-sheet').tap();
			await page.raw.waitForSelector('.t-sheet');
			await page.raw.waitForTimeout(600);
			const close = page.raw.getByRole('button', { name: 'Cerrar hoja' });
			const at = (await close.boundingBox())!;
			const hit = await page.raw.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[role="dialog"],[role="alertdialog"]')?.getAttribute('aria-label'), [at.x + at.width / 2, at.y + at.height / 2]);
			expect(hit).toBe('Hoja');
			await page.raw.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect(await page.raw.locator('.t-dialog').count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('is not trapped by a themed `.telar` region that moves with the sheet, and keeps that region theme and variables', async () => {
		const page = await openFixture('SheetThemeFixture', phone);
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Categories');
			await page.raw.waitForTimeout(600);
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			const box = (await page.raw.locator('.t-sheet').boundingBox())!;
			expect(box.x).toBe(0);
			expect(box.width).toBe(360);
			const pane = page.raw.locator('.t-sheet .body:has(label.t-choice)');
			const theme = await pane.evaluate((el) => ({ theme: el.closest('[data-theme]')?.getAttribute('data-theme'), accent: getComputedStyle(el).getPropertyValue('--accent').trim() }));
			expect(theme).toEqual({ theme: 'dark', accent: '#a33' });
			const done = (await page.raw.getByRole('button', { name: 'Done' }).boundingBox())!;
			await page.raw.touchscreen.tap(done.x + done.width / 2, done.y + done.height / 2);
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Item');
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('leaves with the layer it was opened in when the page closes that one', async () => {
		const page = await openFixture('SheetNestedFixture', phone);
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Categories');
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#shut')!.click());
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet, .t-veil, .t-sheet .body').length === 0);
		} finally {
			await page.close();
		}
	});
});

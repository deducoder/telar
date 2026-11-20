import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;

/** A page scrolled down, with one thing opened by a button that stays in view. */
async function scrolledThenOpen(button: string) {
	const page = await openFixture('LayersFixture', phone);
	await page.scrollTo(1200);
	await page.raw.click(button);
	return page;
}

describe('layers on a scrolled page', () => {
	it('the sheet opens without moving the page and sits on the bottom edge of the screen', async () => {
		const page = await scrolledThenOpen('#open-sheet');
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			expect(await page.evaluate(() => window.scrollY)).toBe(1200);
			const sheet = await page.rect('.t-sheet');
			expect(sheet.bottom).toBeCloseTo(760, 0);
			expect(sheet.top).toBeGreaterThan(0);
			const veil = await page.rect('.t-veil');
			expect([veil.top, veil.bottom]).toEqual([0, 760]);
		} finally {
			await page.close();
		}
	});

	it('the action sheet opens without moving the page and sits on the bottom edge of the screen', async () => {
		const page = await scrolledThenOpen('#open-actions');
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-actsheet')?.getAnimations().length === 0);
			expect(await page.evaluate(() => window.scrollY)).toBe(1200);
			expect((await page.rect('.t-actsheet')).bottom).toBeCloseTo(760, 0);
		} finally {
			await page.close();
		}
	});

	it('the dialog opens without moving the page and is centered on the screen', async () => {
		const page = await scrolledThenOpen('#open-dialog');
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-dialog')?.getAnimations().length === 0);
			expect(await page.evaluate(() => window.scrollY)).toBe(1200);
			const dialog = await page.rect('.t-dialog');
			expect((dialog.top + dialog.bottom) / 2).toBeCloseTo(380, 0);
		} finally {
			await page.close();
		}
	});

	it('the toast appears inside the screen', async () => {
		const page = await scrolledThenOpen('#show-toast');
		try {
			await page.raw.waitForSelector('.t-toast');
			const toast = await page.rect('.t-toast');
			expect(toast.top).toBeGreaterThanOrEqual(0);
			expect(toast.bottom).toBeLessThanOrEqual(760);
			expect(await page.evaluate(() => window.scrollY)).toBe(1200);
		} finally {
			await page.close();
		}
	});
});

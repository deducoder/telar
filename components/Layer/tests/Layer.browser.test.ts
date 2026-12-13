import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;

/** A page scrolled down, with one thing opened by a button that stays in view. */
async function scrolledThenOpen(button: string) {
	const page = await openFixture('LayersFixture', phone);
	await page.scrollTo(1200);
	await page.raw.click(button);
	return page;
}

/** Where the top of the page is on the screen: an open layer fixes the body there, so `scrollY` says nothing while it is open. */
const pageTop = (page: Awaited<ReturnType<typeof openFixture>>) => page.evaluate(() => Math.round(document.body.getBoundingClientRect().top));

describe('layers on a scrolled page', () => {
	it('the sheet opens without moving the page and sits on the bottom edge of the screen', async () => {
		const page = await scrolledThenOpen('#open-sheet');
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			expect(await pageTop(page)).toBe(-1200);
			const sheet = await page.rect('.t-sheet');
			// Medium is the expanded sheet sitting lower: its top is at a third of the screen and its bottom is below it.
			expect(sheet.top).toBeCloseTo(760 / 3, 0);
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
			expect(await pageTop(page)).toBe(-1200);
			expect((await page.rect('.t-actsheet')).bottom).toBeCloseTo(760, 0);
		} finally {
			await page.close();
		}
	});

	it('the dialog opens without moving the page and is centered on the screen', async () => {
		const page = await scrolledThenOpen('#open-dialog');
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-dialog')?.getAnimations().length === 0);
			expect(await pageTop(page)).toBe(-1200);
			const dialog = await page.rect('.t-dialog');
			expect((dialog.top + dialog.bottom) / 2).toBeCloseTo(380, 0);
		} finally {
			await page.close();
		}
	});

	it('the page is where it was once the sheet closes', async () => {
		const page = await scrolledThenOpen('#open-sheet');
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
			expect(await page.evaluate(() => window.scrollY)).toBe(1200);
			expect(await pageTop(page)).toBe(-1200);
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

describe('layers over each other', () => {
	it('the dialog and its veil sit over an open sheet, which the stylesheet orders without inline z-index', async () => {
		const page = await openFixture('LayersFixture', phone);
		try {
			await page.raw.click('#open-sheet');
			await page.raw.waitForSelector('.t-sheet');
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#open-dialog')!.click());
			await page.raw.waitForSelector('.t-dialog');
			const z = await page.evaluate(() => {
				const read = (selector: string) => getComputedStyle(document.querySelector(selector)!);
				const veils = Array.from(document.querySelectorAll('.t-veil')).map((veil) => Number(getComputedStyle(veil).zIndex));
				return { sheet: Number(read('.t-sheet').zIndex), dialog: Number(read('.t-dialog').zIndex), veils, position: read('.t-dialog').position };
			});
			expect(z.position).toBe('fixed');
			expect(z.dialog).toBeGreaterThan(z.sheet);
			expect(Math.max(...z.veils)).toBe(z.dialog);
			const top = await page.evaluate(() => {
				const dialog = document.querySelector('.t-dialog')!.getBoundingClientRect();
				const hit = document.elementFromPoint(dialog.left + dialog.width / 2, dialog.top + 8);
				return !!hit?.closest('.t-dialog');
			});
			expect(top).toBe(true);
		} finally {
			await page.close();
		}
	});
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch } from '../../../tests/browser/harness';
import { PANEL, closesWithTheScroll, drag, fieldIn, frames, isOpen, middle, open, scrolled, wheel, type FieldPiece } from '../../../tests/browser/scrolls';

afterAll(closeHarness);

const day: FieldPiece = { field: 'date', opener: 'button#field', given: '2026-12-22' };
closesWithTheScroll(day);

describe('the open calendar and its keys', () => {
	it('stays with the ones that move its day and its month, and closes with the ones that scroll the page', async () => {
		const [page, one] = await fieldIn(day);
		try {
			await open(page, one);
			const from = await scrolled(page, null);
			const at = () => page.raw.evaluate(() => document.activeElement!.textContent!.trim());
			for (const key of ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End']) {
				await page.raw.keyboard.press(key);
				await page.settled();
			}
			expect([await isOpen(page), await scrolled(page, null), await at()]).toEqual([true, from, '27']);
			// The title is no day: there the arrows are of the page
			await page.raw.locator(`${PANEL} button`).first().focus();
			await page.raw.keyboard.press('ArrowDown');
			await expect.poll(() => isOpen(page)).toBe(false);
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.id)).toBe('field');
			expect(await page.raw.textContent('#value')).toBe(day.given);
		} finally {
			await page.close();
		}
	});

	it('closes with the wheel over the calendar, which has nothing to scroll', async () => {
		const [page, one] = await fieldIn(day);
		try {
			await open(page, one);
			await wheel(page, 40, await middle(page, PANEL));
			await expect.poll(() => isOpen(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('closes with a finger that scrolls the page from a day, which it does not choose', async () => {
		const [page, one] = await fieldIn(day, undefined, { touch: true });
		try {
			await open(page, one);
			await drag(page, await middle(page, PANEL), -60);
			await expect.poll(() => isOpen(page)).toBe(false);
			await frames(page);
			expect([await page.raw.textContent('#value'), await page.raw.evaluate(() => document.activeElement!.id)]).toEqual([day.given, 'field']);
		} finally {
			await page.close();
		}
	});
});

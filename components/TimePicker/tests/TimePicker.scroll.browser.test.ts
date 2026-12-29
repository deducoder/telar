import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, type FixturePage } from '../../../tests/browser/harness';
import { closesWithTheScroll, drag, fieldIn, frames, isOpen, middle, open, scrolled, wheel, type FieldPiece } from '../../../tests/browser/scrolls';

afterAll(closeHarness);

const MINUTES = '.t-times-col:last-child>.t-times-list';
const time: FieldPiece = { field: 'time', opener: 'input#field', given: '10:30', inside: MINUTES };
closesWithTheScroll(time);

const value = (page: FixturePage) => page.raw.textContent('#value');
/** A product that writes the time over the field, in as many lines as minutes: the browser scrolls the page to keep in place what is seen. */
const longer = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const over = document.querySelector('#zone')!.previousElementSibling as HTMLElement;
		new MutationObserver(() => (over.style.height = `${200 + 12 * Number(document.querySelector('#value')!.textContent!.slice(3))}px`)).observe(document.querySelector('#value')!, { subtree: true, characterData: true, childList: true });
	});

describe('the open columns of TimePicker', () => {
	it('stay with the wheel over one of them, also when what it chooses makes the page longer', async () => {
		const [page, one] = await fieldIn(time);
		try {
			await longer(page);
			await open(page, one);
			const from = await scrolled(page, null);
			for (let turn = 0; turn < 3; turn++) {
				const before = await value(page);
				await wheel(page, 100, await middle(page, MINUTES));
				await expect.poll(() => value(page)).not.toBe(before);
				await page.settled();
			}
			await frames(page);
			expect([await isOpen(page), await value(page)]).toEqual([true, '10:33']);
			// Safari does not keep in place what is seen
			if (nativeTouch()) expect(await scrolled(page, null)).not.toBe(from);
		} finally {
			await page.close();
		}
	});

	it('stay with the keys that move them', async () => {
		const [page, one] = await fieldIn(time);
		try {
			await open(page, one);
			await page.raw.focus(MINUTES);
			const from = await scrolled(page, null);
			for (const key of ['PageDown', 'ArrowDown', 'Home', 'End']) await page.raw.keyboard.press(key);
			await expect.poll(() => value(page)).toBe('10:59');
			expect([await isOpen(page), await scrolled(page, null)]).toEqual([true, from]);
		} finally {
			await page.close();
		}
	});

	it('give the focus back to the field when the page scrolls', async () => {
		const [page, one] = await fieldIn(time);
		try {
			await open(page, one);
			await page.raw.focus(MINUTES);
			await wheel(page, 40, { x: 740, y: 860 });
			await expect.poll(() => isOpen(page)).toBe(false);
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.id)).toBe('field');
			expect(await value(page)).toBe(time.given);
		} finally {
			await page.close();
		}
	});

	it('leave what is being written as it is', async () => {
		const [page, one] = await fieldIn(time);
		try {
			await open(page, one);
			await page.raw.keyboard.type('14:4');
			await wheel(page, 40, { x: 740, y: 860 });
			await expect.poll(() => isOpen(page)).toBe(false);
			await page.settled();
			expect([await page.raw.inputValue('#field'), await value(page), await isOpen(page)]).toEqual(['14:4', time.given, false]);
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('stay with a finger that slides one of them, and with its way to rest', async () => {
		const [page, one] = await fieldIn(time, undefined, { touch: true });
		try {
			await longer(page);
			await open(page, one);
			await drag(page, await middle(page, MINUTES), -90);
			await expect.poll(() => page.raw.$eval(MINUTES, (one) => one.scrollTop % 44)).toBe(0);
			await page.settled();
			expect(await isOpen(page)).toBe(true);
			expect(await value(page)).not.toBe(time.given);
		} finally {
			await page.close();
		}
	});
});

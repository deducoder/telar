import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

/** The box and the type of each part of a price: the price, the former price and the discount. */
const read = (id: string) => {
	const price = document.getElementById(id)!;
	return [...price.children].map((part) => {
		const box = part.getBoundingClientRect();
		const style = getComputedStyle(part);
		return { tag: part.tagName.toLowerCase(), top: box.top, bottom: box.bottom, left: box.left, right: box.right, middle: box.top + box.height / 2, size: parseFloat(style.fontSize), numbers: style.fontVariantNumeric, color: style.color, line: style.textDecorationLine, lines: Math.round(box.height / parseFloat(style.lineHeight)) };
	});
};

for (const theme of behaviorThemes) {
	describe(`the price of a detail (${theme})`, () => {
		it('is 24 in the text type with tabular figures, and alone when there is no discount', async () => {
			const page = await openFixture('DetailPriceFixture', { ...phone, theme });
			try {
				const parts = await page.raw.evaluate(read, 'alone');
				expect(parts.map((part) => part.tag)).toEqual(['b']);
				expect(parts[0].size).toBe(24);
				expect(parts[0].numbers).toContain('tabular-nums');
				const font = await page.raw.evaluate(() => [getComputedStyle(document.querySelector('#alone b')!).fontFamily, getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--font-text')]);
				expect(font[0].replace(/\s/g, '')).toBe(font[1].replace(/\s/g, ''));
			} finally {
				await page.close();
			}
		});
	});
}

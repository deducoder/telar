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

/** The families of a font list, each without the quotes and spaces around it, since WebKit writes a computed family without its quotes and Chromium keeps them. */
const families = (list: string) => list.split(',').map((family) => family.trim().replace(/^(["'])(.*)\1$/, '$2'));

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
				expect(families(font[0])).toEqual(families(font[1]));
			} finally {
				await page.close();
			}
		});
	});

	describe(`the price of a detail with a discount (${theme})`, () => {
		it('has the former price struck, smaller and secondary, then the discount, centered in one row', async () => {
			const page = await openFixture('DetailPriceFixture', { ...phone, theme });
			try {
				const [price, former, tag] = await page.raw.evaluate(read, 'discount');
				expect([price.tag, former.tag, tag.tag]).toEqual(['b', 's', 'span']);
				expect(former.line).toBe('line-through');
				expect(former.size).toBeLessThan(price.size);
				const muted = await page.raw.evaluate(() => {
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					probe.style.color = 'var(--text-muted)';
					const color = getComputedStyle(probe).color;
					probe.remove();
					return color;
				});
				expect(former.color).toBe(muted);
				expect(former.numbers).toContain('tabular-nums');
				expect(Math.abs(former.middle - price.middle)).toBeLessThanOrEqual(0.5);
				expect(Math.abs(tag.middle - price.middle)).toBeLessThanOrEqual(0.5);
				expect(Math.round(former.left - price.right)).toBe(8);
				expect(Math.round(tag.left - former.right)).toBe(8);
			} finally {
				await page.close();
			}
		});
	});

	describe(`the price of a detail in a narrow place (${theme})`, () => {
		it('drops the discount below and never cuts a price', async () => {
			const page = await openFixture('DetailPriceFixture', { ...phone, theme });
			try {
				const [price, former, tag] = await page.raw.evaluate(read, 'narrow');
				expect(price.lines).toBe(1);
				expect(former.lines).toBe(1);
				expect(tag.top).toBeGreaterThanOrEqual(Math.max(price.bottom, former.bottom));
				const width = await page.raw.evaluate(() => document.getElementById('narrow')!.getBoundingClientRect().right);
				expect(Math.max(price.right, former.right, tag.right)).toBeLessThanOrEqual(width + 0.5);
			} finally {
				await page.close();
			}
		});
	});
}

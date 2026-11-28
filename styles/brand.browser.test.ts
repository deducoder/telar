import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('brand marks', () => {
	for (const theme of behaviorThemes) {
		it(`draws a 20 glyph in a 24 box in one ink, the one of the context (${theme})`, async () => {
			const page = await openFixture('BrandFixture', { theme });
			try {
				const box = await page.rect('#mark');
				expect(Math.round(box.width)).toBe(24);
				expect(Math.round(box.height)).toBe(24);
				const glyph = await page.evaluate<number[]>(`(() => { const el = document.querySelector('#mark'); const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return [b.width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), b.height - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)]; })()`);
				expect(glyph).toEqual([20, 20]);
				const s = await page.style('#mark', ['fill', 'color']);
				expect(s.fill).toBe(s.color);
			} finally {
				await page.close();
			}
		});

		it(`leads a line from the 40 circle with the glyph still 20 (${theme})`, async () => {
			const page = await openFixture('BrandFixture', { theme });
			try {
				const circle = await page.rect('#circle');
				expect(Math.round(circle.width)).toBe(40);
				const lead = await page.rect('#lead');
				expect(Math.round(lead.width)).toBe(24);
				expect(Math.abs((lead.left + lead.right) / 2 - (circle.left + circle.right) / 2)).toBeLessThan(0.5);
				expect(Math.abs((lead.top + lead.bottom) / 2 - (circle.top + circle.bottom) / 2)).toBeLessThan(0.5);
			} finally {
				await page.close();
			}
		});
	}
});

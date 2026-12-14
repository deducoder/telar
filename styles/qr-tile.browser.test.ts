import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

for (const theme of behaviorThemes) {
	describe(`the small QR tile (${theme})`, () => {
		it('measures 160 on the outside with 12 inside, with the corner and the outline of the tile of 200', async () => {
			const page = await openFixture('QrTileFixture', { ...phone, theme });
			try {
				const box = await page.rect('#s1');
				expect([Math.round(box.width), Math.round(box.height)]).toEqual([160, 160]);
				const own = await page.style('#s1', ['paddingTop', 'paddingLeft', 'borderTopLeftRadius', 'boxShadow', 'backgroundColor']);
				const big = await page.style('#big', ['borderTopLeftRadius', 'boxShadow', 'backgroundColor']);
				expect([own.paddingTop, own.paddingLeft]).toEqual(['12px', '12px']);
				expect([own.borderTopLeftRadius, own.boxShadow, own.backgroundColor]).toEqual([big.borderTopLeftRadius, big.boxShadow, big.backgroundColor]);
				// 160 on the outside: the QR gets 136, and two tiles and their 16 fit in the 358 of a phone
				expect(Math.round((await page.rect('#s1 .t-qr')).width)).toBe(136);
			} finally {
				await page.close();
			}
		});

		it('fits two in a row of a 390 phone, 16 apart and inside its width', async () => {
			const page = await openFixture('QrTileFixture', { ...phone, theme });
			try {
				const a = await page.rect('#s1');
				const b = await page.rect('#s2');
				expect(Math.round(a.top)).toBe(Math.round(b.top));
				expect(Math.round(b.left - a.right)).toBe(16);
				expect(a.left).toBeGreaterThanOrEqual(16);
				expect(b.right).toBeLessThanOrEqual(390 - 16);
				expect(await page.evaluate<number>('document.documentElement.scrollWidth')).toBeLessThanOrEqual(390);
			} finally {
				await page.close();
			}
		});
	});
}

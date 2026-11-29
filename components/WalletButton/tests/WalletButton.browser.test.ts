import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`WalletButton (${theme})`, () => {
		it('is 48 high, as wide as its image, centered 16 below the box', async () => {
			const page = await openFixture('WalletFixture', { theme, width: 360, height: 600 });
			try {
				const box = await page.rect('#box');
				const link = await page.rect('.t-wallet > a');
				expect(Math.round(link.height)).toBe(48);
				expect(Math.round(link.width)).toBe(160);
				expect(Math.round(link.top - box.bottom)).toBe(16);
				expect(Math.round(link.left + link.width / 2)).toBe(Math.round(box.left + box.width / 2));
			} finally {
				await page.close();
			}
		});
	});
}

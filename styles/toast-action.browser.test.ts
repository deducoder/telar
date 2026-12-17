import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('the text action of a toast', () => {
	for (const theme of behaviorThemes) {
		it(`trims the padding to 12, keeps the 44 touch area inside the toast, ending at the edge of its content, and gives the text 8 px more at 328 wide (${theme})`, async () => {
			const page = await openFixture('ToastActionFixture', { theme, width: 360, height: 400 });
			try {
				const style = await page.style('#undo', ['paddingLeft', 'paddingRight', 'marginRight']);
				expect(style).toEqual({ paddingLeft: '12px', paddingRight: '12px', marginRight: '0px' });
				const edge = await page.raw.evaluate(() => {
					const toast = document.getElementById('undo')!.closest('.t-toast')!;
					return toast.getBoundingClientRect().right - parseFloat(getComputedStyle(toast).paddingRight) - parseFloat(getComputedStyle(toast).borderRightWidth);
				});
				expect(Math.abs((await page.rect('#undo')).right - edge)).toBeLessThanOrEqual(0.5);
				expect(Math.round((await page.rect('#undo')).height)).toBe(44);
				// The action and the text share what the icon leaves: 236 with the canvas font, whatever the width of "Deshacer".
				const both = (await page.rect('#undo')).width + (await page.rect('#text')).width;
				expect(Math.round(both)).toBe(236);
			} finally {
				await page.close();
			}
		});
	}
});

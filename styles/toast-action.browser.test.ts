import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('the text action of a toast', () => {
	for (const theme of behaviorThemes) {
		it(`trims the padding to 12, keeps the 44 touch area and gives the text 20 px more at 328 wide (${theme})`, async () => {
			const page = await openFixture('ToastActionFixture', { theme, width: 360, height: 400 });
			try {
				const style = await page.style('#undo', ['paddingLeft', 'paddingRight', 'marginRight']);
				expect(style).toEqual({ paddingLeft: '12px', paddingRight: '12px', marginRight: '-12px' });
				expect(Math.round((await page.rect('#undo')).height)).toBe(44);
				// The action and the text share what the icon leaves: 248 with the canvas font, whatever the width of "Deshacer".
				const both = (await page.rect('#undo')).width + (await page.rect('#text')).width;
				expect(Math.round(both)).toBe(248);
			} finally {
				await page.close();
			}
		});
	}
});

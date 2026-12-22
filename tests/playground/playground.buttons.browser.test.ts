import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openPiece } from '../browser/harness';

afterAll(closeHarness);

describe('the examples of the text button under a block', () => {
	it('draw the text above the button in the font of Telar', async () => {
		const page = await openPiece('Button', { width: 390, height: 844, touch: true });
		try {
			for (const state of ['Text aligned', 'Text centered']) {
				const family = await page.raw.locator(`[data-state="${state}"] p`).evaluate((p) => getComputedStyle(p).fontFamily);
				expect(family, state).toContain('IBM Plex');
			}
		} finally {
			await page.close();
		}
	});
});

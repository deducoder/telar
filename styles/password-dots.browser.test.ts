import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The families of a font list, each without the quotes and spaces around it, as every engine writes them its own way. */
const families = (list: string) => list.split(',').map((family) => family.trim().replace(/^(["'])(.*)\1$/, '$2'));

describe('the hidden characters of a password', () => {
	for (const theme of behaviorThemes) {
		it(`are drawn in the font of the system, which has their dot, and the placeholder and a shown password in the text type (${theme})`, async () => {
			const page = await openFixture('PasswordDotsFixture', { theme });
			try {
				// Safari of an iPhone draws the dot that hides each character only from the font of the field, with no fallback: the text
				// type of a product, loaded in parts as IBM Plex Sans from Google Fonts, has no dot and shows an empty box instead
				const fonts = await page.raw.evaluate(() =>
					Object.fromEntries(['hidden', 'empty', 'shown'].map((id) => [id, getComputedStyle(document.getElementById(id)!).fontFamily]).concat([['text', getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--font-text')]]))
				);
				expect(families(fonts.hidden)[0]).toBe('system-ui');
				expect(families(fonts.empty)).toEqual(families(fonts.text));
				expect(families(fonts.shown)).toEqual(families(fonts.text));
			} finally {
				await page.close();
			}
		});
	}
});

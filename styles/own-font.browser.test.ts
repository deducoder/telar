import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** The families of a font list, each without the quotes and spaces around it, as every engine writes them its own way. */
const families = (list: string) => list.split(',').map((family) => family.trim().replace(/^(["'])(.*)\1$/, '$2'));

/** Each of these elements of a page that declares no font is drawn in the text type of Telar. */
async function inTheTextType(theme: string, ids: string[]) {
	const page = await openFixture('OwnFontFixture', { theme });
	try {
		const [text, ...drawn] = await page.raw.evaluate(
			(list) => [getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--font-text'), ...list.map((id) => getComputedStyle(document.getElementById(id)!).fontFamily)],
			ids
		);
		for (const [index, id] of ids.entries()) expect(families(drawn[index]), id).toEqual(families(text));
	} finally {
		await page.close();
	}
}

describe('a piece on a page that declares no font', () => {
	for (const theme of behaviorThemes) {
		it(`draws the button of a field in the text type on a page that declares no font (${theme})`, () => inTheTextType(theme, ['field-button']));

		it(`draws the foot and the bare text of its identity in the text type on a page that declares no font (${theme})`, () =>
			inTheTextType(theme, ['foot', 'foot-name', 'foot-phrase']));

		it(`draws a tile and its figure in the text type on a page that declares no font (${theme})`, () =>
			inTheTextType(theme, ['tile-button', 'figure-button', 'tile-label', 'figure-label']));
	}
});

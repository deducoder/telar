import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const tokens = JSON.parse(readFileSync(new URL('../../tokens/tokens.json', import.meta.url), 'utf8')).type.families;
const nameOf = (stack: string) => stack.match(/^"([^"]+)"/)![1];
const families = { serif: nameOf(tokens.serif), sans: nameOf(tokens.sans), mono: nameOf(tokens.mono) };

/** The faces the page declares (a face downloads when some text uses it) and, apart, the ones already loaded, by family, weight and style. */
const faces = (page: Awaited<ReturnType<typeof openManual>>) =>
	page.raw.evaluate(async () => {
		await document.fonts.ready;
		const name = (face: FontFace) => `${face.family.replace(/"/g, '')} ${face.weight} ${face.style}`;
		return { declared: Array.from(document.fonts).map(name), loaded: Array.from(document.fonts).filter((face) => face.status === 'loaded').map(name) };
	});

const cases = [
	{ theme: 'light', width: 1440, height: 900, touch: false },
	{ theme: 'dark', width: 390, height: 844, touch: true }
];

for (const one of cases) {
	describe(`the type families of the tokens in the manual (${one.theme}, ${one.width})`, () => {
		it('loads the family of each voice with the weights its token lists and draws the text with it', async () => {
			const page = await openManual('foundations/typography', one);
			try {
				const { declared, loaded } = await faces(page);
				for (const weight of ['400 normal', '400 italic']) expect(declared, `serif ${weight}`).toContain(`${families.serif} ${weight}`);
				for (const weight of ['400', '500']) expect(declared, `sans ${weight}`).toContain(`${families.sans} ${weight} normal`);
				expect(declared, 'sans 600').not.toContain(`${families.sans} 600 normal`);
				expect(declared).toContain(`${families.mono} 400 normal`);
				expect(loaded).toContain(`${families.serif} 400 normal`);
				expect(loaded).toContain(`${families.sans} 400 normal`);
				const drawn = await page.raw.evaluate(() => ({
					title: getComputedStyle(document.querySelector('h1')!).fontFamily,
					text: getComputedStyle(document.querySelector('main p')!).fontFamily
				}));
				// The first family of the list is the one the text is drawn with. Chromium writes a name with spaces in quotes and WebKit does not
				const first = (list: string) => list.split(',')[0].trim().replace(/^"(.*)"$/, '$1');
				expect(first(drawn.title)).toBe(families.serif);
				expect(first(drawn.text)).toBe(families.sans);
				expect(await page.raw.evaluate((f) => document.fonts.check(`16px "${f}"`), families.sans)).toBe(true);
			} finally {
				await page.close();
			}
		}, 120000);
	});
}

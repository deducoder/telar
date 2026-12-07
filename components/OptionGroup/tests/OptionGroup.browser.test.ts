import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

// WebKit drops the quotes around a family name; Chromium keeps them.
const bare = (family: string) => family.replace(/["'\s]/g, '');
const fonts = (selector: string) =>
	`[...document.querySelectorAll(${JSON.stringify(selector)})].map((el) => getComputedStyle(el).fontFamily)`;

describe('OptionGroup tiles in a real browser', () => {
	for (const theme of behaviorThemes) {
		it(`writes each sample in the typeface of its option and keeps the label in Telar's (${theme})`, async () => {
			const page = await openFixture('OptionGroupFontsFixture', { theme });
			try {
				const samples = await page.evaluate<string[]>(fonts('#faces .t-tile b'));
				expect(samples).toEqual(['serif', 'monospace', 'sans-serif']);
				expect(new Set(samples).size).toBe(3);
				const telar = await page.evaluate<string>(`getComputedStyle(document.querySelector('.telar')).getPropertyValue('--font-text').trim()`);
				const labels = await page.evaluate<string[]>(fonts('#faces .t-tile span'));
				expect(labels.map(bare)).toEqual(labels.map(() => bare(telar)));
			} finally {
				await page.close();
			}
		});

		it(`draws the sample of an option without a typeface in the tile's own letter, as before (${theme})`, async () => {
			const page = await openFixture('OptionGroupFontsFixture', { theme });
			try {
				const [tile, sample] = await page.evaluate<string[]>(
					`(() => { const t = document.querySelector('#plain .t-tile'); return [getComputedStyle(t).fontFamily, getComputedStyle(t.querySelector('b')).fontFamily]; })()`
				);
				expect(sample).toBe(tile);
				expect(await page.evaluate<boolean>(`document.querySelector('#plain .t-tile b').hasAttribute('style')`)).toBe(false);
			} finally {
				await page.close();
			}
		});
	}
});

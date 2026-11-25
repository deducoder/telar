import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The value of a token as the browser paints it, for a color. */
const colorOf = (variable: string) => `(() => { const p = document.createElement('i'); p.style.color = 'var(${variable})'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`;
const backgroundOf = (variable: string) => `(() => { const p = document.createElement('i'); p.style.backgroundColor = 'var(${variable})'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c; })()`;

describe('On this page, the rail', () => {
	for (const theme of ['light', 'dark'] as const) {
		for (const width of [390, 1440]) {
			it(`draws the heading muted, the sections muted with a line at the left and the sub-sections indented, ${theme} at ${width}`, async () => {
				const page = await openFixture('TocFixture', { theme, width });
				try {
					const heading = await page.style('#rail .t-toc-h', ['fontSize', 'lineHeight', 'fontWeight', 'color', 'marginBottom']);
					expect([heading.fontSize, heading.lineHeight, heading.fontWeight, heading.marginBottom]).toEqual(['13px', '18px', '500', '8px']);
					expect(heading.color).toBe(await page.evaluate<string>(colorOf('--text-muted')));
					const link = await page.style('#rail a:first-of-type', ['fontSize', 'lineHeight', 'paddingLeft', 'paddingTop', 'borderLeftWidth', 'borderLeftColor', 'color', 'textDecorationLine']);
					expect([link.fontSize, link.lineHeight, link.paddingLeft, link.paddingTop, link.borderLeftWidth, link.textDecorationLine]).toEqual(['14px', '20px', '12px', '6px', '2px', 'none']);
					expect(link.color).toBe(await page.evaluate<string>(colorOf('--text-muted')));
					expect(link.borderLeftColor).toBe(await page.evaluate<string>(colorOf('--line')));
					expect((await page.style('#rail a.t-toc-sub', ['paddingLeft'])).paddingLeft).toBe('24px');
					expect(await page.evaluate<number>(`document.querySelector('#rail a').getBoundingClientRect().height`)).toBe(32);
				} finally {
					await page.close();
				}
			});

			it(`marks the current section with the accent, a heavier weight and the line in the accent, ${theme} at ${width}`, async () => {
				const page = await openFixture('TocFixture', { theme, width });
				try {
					const current = await page.style('#rail a[aria-current]', ['color', 'borderLeftColor', 'fontWeight']);
					expect(current.color).toBe(await page.evaluate<string>(colorOf('--accent')));
					expect(current.borderLeftColor).toBe(await page.evaluate<string>(colorOf('--accent')));
					expect(current.fontWeight).toBe('500');
				} finally {
					await page.close();
				}
			});
		}

		it(`darkens a section to the text color under the pointer, ${theme}`, async () => {
			const page = await openFixture('TocFixture', { theme, width: 1440 });
			try {
				await page.raw.hover('#rail a:first-of-type');
				expect((await page.style('#rail a:first-of-type', ['color'])).color).toBe(await page.evaluate<string>(colorOf('--text')));
				await page.raw.hover('#rail a[aria-current]');
				expect((await page.style('#rail a[aria-current]', ['color'])).color).toBe(await page.evaluate<string>(colorOf('--accent')));
			} finally {
				await page.close();
			}
		});
	}
});

describe('On this page, the sheet and the row of the phone', () => {
	for (const theme of ['light', 'dark'] as const) {
		for (const width of [390, 1440]) {
			it(`gives each section of the sheet 46 of height and indents the sub-sections 32, ${theme} at ${width}`, async () => {
				const page = await openFixture('TocFixture', { theme, width });
				try {
					const link = await page.style('#sheet a:first-of-type', ['fontSize', 'lineHeight', 'paddingLeft', 'paddingTop']);
					expect([link.fontSize, link.lineHeight, link.paddingLeft, link.paddingTop]).toEqual(['15px', '22px', '16px', '12px']);
					expect((await page.style('#sheet a.t-toc-sub', ['paddingLeft'])).paddingLeft).toBe('32px');
					expect(await page.evaluate<number>(`document.querySelector('#sheet a').getBoundingClientRect().height`)).toBe(46);
				} finally {
					await page.close();
				}
			});

			it(`draws the row as a pill of 56 on the alternate surface, the label muted over the section in the text color, ${theme} at ${width}`, async () => {
				const page = await openFixture('TocFixture', { theme, width });
				try {
					const row = await page.style('#row', ['minHeight', 'paddingLeft', 'borderRadius', 'backgroundColor', 'columnGap']);
					expect([row.minHeight, row.paddingLeft, row.columnGap]).toEqual(['56px', '16px', '12px']);
					expect(row.backgroundColor).toBe(await page.evaluate<string>(backgroundOf('--surface-alt')));
					expect(parseFloat(row.borderRadius)).toBeGreaterThan(100);
					expect(await page.evaluate<number>(`document.querySelector('#row').getBoundingClientRect().width`)).toBe(296);
					const label = await page.style('#row > span', ['fontSize', 'lineHeight', 'color']);
					expect([label.fontSize, label.lineHeight]).toEqual(['13px', '18px']);
					expect(label.color).toBe(await page.evaluate<string>(colorOf('--text-muted')));
					const section = await page.style('#row b', ['fontSize', 'lineHeight', 'fontWeight', 'color']);
					expect([section.fontSize, section.lineHeight, section.fontWeight]).toEqual(['15px', '22px', '500']);
					expect(section.color).toBe(await page.evaluate<string>(colorOf('--text')));
					expect((await page.style('#row > .t-ico', ['color'])).color).toBe(await page.evaluate<string>(colorOf('--text-muted')));
				} finally {
					await page.close();
				}
			});
		}
	}
});

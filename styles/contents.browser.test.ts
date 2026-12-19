import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** A token of the list's theme, as the browser computes it for `property`. */
const token = (name: string, property: 'color' | 'fontFamily' = 'color') => `(() => {
	const probe = document.getElementById('page').appendChild(document.createElement('i'));
	probe.style.${property} = 'var(${name})';
	const value = getComputedStyle(probe)['${property}'];
	probe.remove();
	return value;
})()`;

describe('a list of contents beside a page', () => {
	for (const theme of behaviorThemes) {
		it(`has no box, its sections in the sans of the text and each level indented on a guide line (${theme})`, async () => {
			const page = await openFixture('ContentsFixture', { theme });
			try {
				const look = await page.raw.evaluate(() => {
					const nav = getComputedStyle(document.getElementById('page')!);
					const head = document.querySelector('#page .t-contents-head')!;
					const level = document.querySelector('#page .t-contents-level')!;
					const group = getComputedStyle(document.querySelector('#page .t-contents-group')!);
					const name = getComputedStyle(head);
					const line = getComputedStyle(level);
					return {
						box: [nav.backgroundColor, nav.borderTopLeftRadius, nav.boxShadow],
						head: [name.fontFamily, name.fontSize, name.fontWeight],
						count: getComputedStyle(head.querySelector('i')!).color,
						guide: [line.borderLeftWidth, line.borderLeftStyle, line.borderLeftColor],
						indent: level.getBoundingClientRect().left - document.getElementById('page')!.getBoundingClientRect().left,
						group: [group.fontSize, group.color]
					};
				});
				expect(look.box).toEqual(['rgba(0, 0, 0, 0)', '0px', 'none']);
				expect(look.head).toEqual([await page.raw.evaluate(token('--font-text', 'fontFamily')), '15px', '500']);
				expect(look.count).toBe(await page.raw.evaluate(token('--text-muted')));
				expect(look.guide).toEqual(['1px', 'solid', await page.raw.evaluate(token('--line'))]);
				expect(look.indent).toBe(12);
				expect(look.group).toEqual(['13px', await page.raw.evaluate(token('--text-muted'))]);
			} finally {
				await page.close();
			}
		});
	}

	it('has rows of 36 beside the page and of 44 in a sheet, where a phone shows it', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const rows = await page.raw.evaluate(() =>
				['page', 'sheet'].map((id) =>
					[...document.querySelectorAll(`#${id} a:not([href="#long"]), #${id} .t-contents-head`)].map((one) => Math.round(one.getBoundingClientRect().height))
				)
			);
			expect(new Set(rows[0])).toEqual(new Set([36]));
			expect(new Set(rows[1])).toEqual(new Set([44]));
		} finally {
			await page.close();
		}
	});
});

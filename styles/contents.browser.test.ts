import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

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
		it(`has no box, the name of a section fixed under a line, its groups as rows and the pages of the open one on a guide line (${theme})`, async () => {
			const page = await openFixture('ContentsFixture', { theme });
			try {
				const look = await page.raw.evaluate(() => {
					const nav = getComputedStyle(document.getElementById('page')!);
					const [open, closed] = [...document.querySelectorAll('#page button.t-contents-head')].map((one) => getComputedStyle(one));
					const level = document.querySelector('#page .t-contents-level')!;
					const name = getComputedStyle(document.querySelector('#page .t-contents-group')!);
					const line = getComputedStyle(level);
					return {
						box: [nav.backgroundColor, nav.borderTopLeftRadius, nav.boxShadow],
						name: [name.fontFamily, name.fontSize, name.fontWeight, name.color, name.borderTopWidth, name.borderTopStyle, name.borderTopColor],
						rows: [open, closed].map((one) => [one.fontFamily, one.fontSize, one.fontWeight, one.color]),
						guide: [line.borderLeftWidth, line.borderLeftStyle, line.borderLeftColor],
						indent: level.getBoundingClientRect().left - document.getElementById('page')!.getBoundingClientRect().left
					};
				});
				const [font, text, muted, rule] = [await page.raw.evaluate(token('--font-text', 'fontFamily')), await page.raw.evaluate(token('--text')), await page.raw.evaluate(token('--text-muted')), await page.raw.evaluate(token('--line'))];
				expect(look.box).toEqual(['rgba(0, 0, 0, 0)', '0px', 'none']);
				expect(look.name).toEqual([font, '13px', '500', muted, '1px', 'solid', rule]);
				expect(look.rows).toEqual([[font, '15px', '400', text], [font, '15px', '400', muted]]);
				expect(look.guide).toEqual(['1px', 'solid', rule]);
				expect(look.indent).toBe(12);
			} finally {
				await page.close();
			}
		});
	}

	it('draws no line over the name of a section that starts the list', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const line = () => page.raw.evaluate(() => getComputedStyle(document.querySelector('#page .t-contents-group')!).borderTopWidth);
			expect(await line()).toBe('1px');
			await page.raw.evaluate(() => document.querySelector('#page > a')!.remove());
			expect(await line()).toBe('0px');
		} finally {
			await page.close();
		}
	});

	it('sets apart with a line what goes after the groups of a section, so it does not read as one of them', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const look = () =>
				page.raw.evaluate(() => {
					const section = document.querySelector('#page [role="group"]')!;
					const style = getComputedStyle(section);
					return { line: [style.borderBottomWidth, style.borderBottomStyle], room: Math.round(document.querySelector('#page > .t-contents-head')?.getBoundingClientRect().top! - section.getBoundingClientRect().bottom) };
				});
			expect(await look()).toEqual({ line: ['1px', 'solid'], room: 18 });
			// The last section, and one with another section after it, which has its own line, draw none
			await page.raw.evaluate(() => document.querySelector('#page > .t-contents-head')!.remove());
			expect((await look()).line[0]).toBe('0px');
		} finally {
			await page.close();
		}
	});

	it('points the arrow of a closed row to the right and the one of an open row down', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			// The icon points down as it is drawn, so a turn of a quarter back points it to the right
			const turns = await page.raw.evaluate(() =>
				[...document.querySelectorAll('#page .t-contents-i')].map((one) => {
					const { a, b } = new DOMMatrix(getComputedStyle(one).transform);
					return Math.round((Math.atan2(b, a) * 180) / Math.PI);
				})
			);
			expect(turns).toEqual([0, -90, -90]);
		} finally {
			await page.close();
		}
	});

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
			// The name of a section with its own page is a link that looks as the row of any other
			const name = await page.raw.evaluate(() => {
				const style = getComputedStyle(document.querySelector('#page .t-contents-head > a')!);
				return [style.fontWeight, style.color === getComputedStyle(document.querySelector('#page button.t-contents-head[aria-expanded="false"]')!).color];
			});
			expect(name).toEqual(['400', true]);
		} finally {
			await page.close();
		}
	});

	it('wraps a long name of a group or of a section with its own page, never cut', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const seen = await page.raw.evaluate(() => {
				const nav = document.getElementById('page')!;
				return [nav.querySelector<HTMLElement>('button.t-contents-head > span')!, nav.querySelector<HTMLElement>('.t-contents-head > a')!].map((name) => {
					name.textContent = 'A name far too long for the one row of its column';
					const row = name.closest('.t-contents-head')!;
					const arrow = row.querySelector('.t-contents-i')!.getBoundingClientRect();
					return { rows: row.getBoundingClientRect().height, cut: name.scrollWidth > name.clientWidth, clear: name.getBoundingClientRect().right <= arrow.left, spills: nav.scrollWidth - nav.clientWidth };
				});
			});
			expect(seen).toEqual([1, 2].map(() => ({ rows: 58, cut: false, clear: true, spills: 0 })));
		} finally {
			await page.close();
		}
	});

	// Beside the page the arrows of the sections with no link stay at 6 from the edge; in a sheet they go to 10, where the arrow of 44 has its icon
	it('keeps the arrow of a section whose name is a link in line with the others, beside the page and in a sheet', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const seen = await page.raw.evaluate(() =>
				['page', 'sheet'].map((id) => {
					const nav = document.getElementById(id)!;
					const edge = nav.getBoundingClientRect().right;
					const from = (one: Element) => Math.round(edge - one.getBoundingClientRect().right);
					const fold = nav.querySelector('.t-contents-fold')!;
					const box = fold.getBoundingClientRect();
					return { arrows: [...nav.querySelectorAll('.t-contents-i')].map(from), fold: [from(fold), Math.round(box.width), Math.round(box.height)] };
				})
			);
			expect(seen[0]).toEqual({ arrows: [6, 6, 6], fold: [0, 36, 36] });
			expect(seen[1]).toEqual({ arrows: [10, 10, 10], fold: [0, 44, 44] });
		} finally {
			await page.close();
		}
	});

	it('marks the open page in the accent, veils a page and a row under the pointer and pressed, all in a block of round corners, and wraps a long name', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const seen = await page.raw.evaluate(() => {
				const tone = (value: string) => {
					const probe = document.getElementById('page')!.appendChild(document.createElement('i'));
					probe.style.color = value;
					const color = getComputedStyle(probe).color;
					probe.remove();
					return color;
				};
				const current = document.querySelector<HTMLElement>('#page a[aria-current="page"]')!;
				const other = document.querySelector<HTMLElement>('#page a[href="#neutrals"]')!;
				const long = document.querySelector<HTMLElement>('#page a[href="#long"]')!;
				const look = getComputedStyle(current);
				const back = () => getComputedStyle(other).backgroundColor;
				const row = document.querySelector<HTMLElement>('#page button.t-contents-head')!;
				const rowBack = () => getComputedStyle(row).backgroundColor;
				const rows = [rowBack()];
				for (const state of ['is-hover', 'is-active']) {
					row.classList.add(state);
					rows.push(rowBack());
					row.classList.remove(state);
				}
				const rest = back();
				other.classList.add('is-hover');
				const hover = back();
				other.classList.replace('is-hover', 'is-active');
				const pressed = back();
				const veil = (n: number) => {
					const probe = document.getElementById('page')!.appendChild(document.createElement('i'));
					probe.style.backgroundColor = `color-mix(in srgb,var(--text) ${n}%,transparent)`;
					const color = getComputedStyle(probe).backgroundColor;
					probe.remove();
					return color;
				};
				return {
					current: [look.backgroundColor, look.color],
					wanted: [getComputedStyle(Object.assign(document.getElementById('page')!.appendChild(document.createElement('i')), { style: 'background:var(--accent-tint)' })).backgroundColor, tone('var(--accent)')],
					rest,
					rows,
					corners: [current, other, row, document.querySelector('#page .t-contents-fold')!].map((one) => getComputedStyle(one).borderRadius),
					round: getComputedStyle(document.getElementById('page')!).getPropertyValue('--radius-photo').trim(),
					hover,
					pressed,
					veils: [veil(6), veil(12)],
					long: [Math.round(long.getBoundingClientRect().height), getComputedStyle(long).whiteSpace, getComputedStyle(long).textOverflow]
				};
			});
			expect(seen.current).toEqual(seen.wanted);
			expect(new Set(seen.corners)).toEqual(new Set([seen.round]));
			expect(seen.rows).toEqual(['rgba(0, 0, 0, 0)', ...seen.veils]);
			expect(seen.rest).toBe('rgba(0, 0, 0, 0)');
			expect([seen.hover, seen.pressed]).toEqual(seen.veils);
			expect(seen.long[0]).toBeGreaterThanOrEqual(36 + 22 - 1);
			expect(seen.long.slice(1)).toEqual(['normal', 'clip']);
		} finally {
			await page.close();
		}
	});
});

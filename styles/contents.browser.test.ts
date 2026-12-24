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
				expect(look.group).toEqual(['12px', await page.raw.evaluate(token('--text-muted'))]);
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
			// The name of a section with its own page is a link in the weight and the colour of a header
			const name = await page.raw.evaluate(() => {
				const style = getComputedStyle(document.querySelector('#page .t-contents-head > a')!);
				return [style.fontWeight, style.color === getComputedStyle(document.querySelector('#page button.t-contents-head')!).color];
			});
			expect(name).toEqual(['500', true]);
		} finally {
			await page.close();
		}
	});

	it('draws the name of a group smaller with more air above, and its pages one step further in than it, beside the page and in a sheet', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const seen = await page.raw.evaluate(() =>
				['page', 'sheet'].map((id) => {
					const level = document.querySelector<HTMLElement>(`#${id} .t-contents-level`)!;
					const group = level.querySelector<HTMLElement>('.t-contents-group')!;
					const look = getComputedStyle(group);
					const left = (one: Element) => Math.round(one.getBoundingClientRect().left);
					const pages = [...level.querySelectorAll('a')];
					const under = pages.map((one) => left(one) - left(group));
					const pill = left(level.querySelector('a[aria-current="page"]')!) - left(group);
					// The same level with no group: its pages stay where the name of a group starts
					group.remove();
					const alone = pages.map((one) => left(one) - left(level) - parseFloat(getComputedStyle(level).paddingLeft) - parseFloat(getComputedStyle(level).borderLeftWidth));
					level.prepend(group);
					return { font: [look.fontSize, look.lineHeight, look.fontWeight], pad: [look.paddingTop, look.paddingLeft, look.paddingBottom], under, pill, alone };
				})
			);
			for (const [index, one] of seen.entries()) {
				const where = ['page', 'sheet'][index];
				expect(one.font, where).toEqual(['12px', '16px', '500']);
				expect(one.pad, where).toEqual(['16px', '12px', '4px']);
				expect(new Set(one.under), where).toEqual(new Set([12]));
				expect(one.pill, where).toBe(12);
				expect(new Set(one.alone), where).toEqual(new Set([0]));
			}
		} finally {
			await page.close();
		}
	});

	it('keeps a long name of a section in one row, cut with an ellipsis, so each header keeps its place while the list scrolls', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const seen = await page.raw.evaluate(() => {
				const long = 'A section with a name far too long for its column';
				const [fold, own] = [...document.querySelectorAll<HTMLElement>('#page .t-contents-head')].slice(1);
				fold.querySelector('span')!.firstChild!.textContent = `${long} `;
				own.querySelector('a')!.firstChild!.textContent = `${long} `;
				const name = (one: HTMLElement) => getComputedStyle(one).textOverflow;
				return [Math.round(fold.getBoundingClientRect().height), Math.round(own.getBoundingClientRect().height), name(fold.querySelector('span')!), name(own.querySelector('a')!)];
			});
			expect(seen).toEqual([36, 36, 'ellipsis', 'ellipsis']);
		} finally {
			await page.close();
		}
	});

	it('keeps the count of a section whose name is a link as far from the name as that of any other section, and cuts a long one with an ellipsis', async () => {
		const page = await openFixture('ContentsFixture');
		try {
			const seen = await page.raw.evaluate(() =>
				['page', 'sheet'].map((id) => {
					// From where the name ends to where its count starts
					const gap = (one: Element) => {
						const range = document.createRange();
						range.setStart(one.firstChild!, 0);
						range.setEnd(one.firstChild!, one.firstChild!.textContent!.trimEnd().length);
						return one.querySelector('i')!.getBoundingClientRect().left - range.getBoundingClientRect().right;
					};
					const link = document.querySelector(`#${id} .t-contents-head > a`)!;
					// Both gaps after the same name: the last letter of a name moves where an engine says it ends
					const other = document.querySelector(`#${id} .t-contents-head > span`)!;
					other.firstChild!.textContent = link.firstChild!.textContent;
					return { link: gap(link), other: gap(other), height: Math.round(link.getBoundingClientRect().height) };
				})
			);
			for (const [index, one] of seen.entries()) {
				const where = ['page', 'sheet'][index];
				expect(one.other, where).toBeGreaterThan(2);
				expect(one.link, where).toBeCloseTo(one.other, 1);
				expect(one.height, where).toBe([36, 44][index]);
			}
			const name = page.raw.locator('#page .t-contents-head > a');
			const cut = await name.evaluate((link) => {
				link.firstChild!.textContent = 'A section with a name far too long for its column ';
				const range = document.createRange();
				range.selectNodeContents(link);
				const own = link.getBoundingClientRect();
				const nav = link.closest('nav')!;
				return {
					longer: range.getBoundingClientRect().width > link.clientWidth,
					height: Math.round(own.height),
					clear: own.right <= link.nextElementSibling!.getBoundingClientRect().left,
					spills: nav.scrollWidth - nav.clientWidth
				};
			});
			expect(cut).toEqual({ longer: true, height: 36, clear: true, spills: 0 });
			// The ellipsis is drawn: the name does not look as it does when it is only clipped
			const drawn = await name.screenshot();
			await name.evaluate((link: HTMLElement) => (link.style.textOverflow = 'clip'));
			expect(drawn.equals(await name.screenshot())).toBe(false);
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

	it('marks the open page in a pill of the accent, veils a page under the pointer and pressed, and wraps a long name', async () => {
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
					current: [look.backgroundColor, look.color, look.borderTopLeftRadius],
					wanted: [getComputedStyle(Object.assign(document.getElementById('page')!.appendChild(document.createElement('i')), { style: 'background:var(--accent-tint)' })).backgroundColor, tone('var(--accent)')],
					rest,
					hover,
					pressed,
					veils: [veil(6), veil(12)],
					long: [Math.round(long.getBoundingClientRect().height), getComputedStyle(long).whiteSpace, getComputedStyle(long).textOverflow]
				};
			});
			expect(seen.current.slice(0, 2)).toEqual(seen.wanted);
			expect(parseFloat(seen.current[2])).toBeGreaterThanOrEqual(999);
			expect(seen.rest).toBe('rgba(0, 0, 0, 0)');
			expect([seen.hover, seen.pressed]).toEqual(seen.veils);
			expect(seen.long[0]).toBeGreaterThanOrEqual(36 + 22 - 1);
			expect(seen.long.slice(1)).toEqual(['normal', 'clip']);
		} finally {
			await page.close();
		}
	});
});

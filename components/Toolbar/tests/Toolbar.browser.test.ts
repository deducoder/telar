import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Where the bar, its search, its filters and its views are. */
const places = (page: FixturePage) =>
	page.evaluate(() => {
		const at = (el: Element) => el.getBoundingClientRect().toJSON() as DOMRect;
		const one = (selector: string) => at(document.querySelector(selector)!);
		return { bar: one('.t-toolbar'), search: one('.t-affix'), seg: one('.t-seg--icons'), filters: Array.from(document.querySelectorAll('.t-toolbar-filters select'), at) };
	});

for (const theme of behaviorThemes) {
	describe(`Toolbar and WideRows (${theme})`, () => {
		it('puts the search at the start and the views control at the end of one line', async () => {
			const page = await openFixture('ListFixture', { theme, width: 1200, height: 800 });
			try {
				const bar = await page.rect('.t-toolbar');
				const search = await page.rect('.t-affix');
				const seg = await page.rect('.t-seg--icons');
				expect(Math.round(search.left)).toBe(Math.round(bar.left));
				expect(Math.round(seg.right)).toBe(Math.round(bar.right));
				expect(Math.abs(search.top + search.height / 2 - (seg.top + seg.height / 2))).toBeLessThan(2);
				expect(Math.round(search.width)).toBeLessThanOrEqual(360);
				expect(Math.round(seg.width)).toBe(2 * 56 + 8);
			} finally {
				await page.close();
			}
		});

		it('puts the pills in a row of their own under the search', async () => {
			const page = await openFixture('ListFixture', { theme, width: 1200, height: 800 });
			try {
				const first = await page.rect('.t-toolbar');
				const pills = await page.rect('.t-toolbar-pills');
				expect(pills.top).toBeGreaterThanOrEqual(first.bottom);
			} finally {
				await page.close();
			}
		});

		it('puts the filters in the line of the search, at 32, with the views at its end', async () => {
			const page = await openFixture('ToolbarFixture', { theme, width: 1200, height: 800 });
			try {
				const { bar, search, filters, seg } = await places(page);
				expect(filters.map((f) => f.height)).toEqual([32, 32, 32]);
				for (const f of filters) expect(Math.abs(f.top + f.height / 2 - (search.top + search.height / 2))).toBeLessThan(2);
				expect(filters[0].left).toBeGreaterThanOrEqual(search.right + 12);
				expect(filters[2].right).toBeLessThan(seg.left);
				expect(Math.round(seg.right)).toBe(Math.round(bar.right));
			} finally {
				await page.close();
			}
		});

		it('moves the filters together under the search when they do not fit next to it, with the views at the end of their line', async () => {
			const page = await openFixture('ToolbarFixture', { theme, width: 680, height: 800 });
			try {
				const { bar, search, filters, seg } = await places(page);
				for (const f of filters) expect(f.top).toBeGreaterThanOrEqual(search.bottom);
				expect(new Set(filters.map((f) => Math.round(f.top))).size).toBe(1);
				expect(Math.round(filters[0].left)).toBe(Math.round(bar.left));
				expect(filters[2].right).toBeLessThan(seg.left);
				expect(seg.top).toBeGreaterThanOrEqual(search.bottom);
				expect(Math.round(seg.right)).toBe(Math.round(bar.right));
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(680);
			} finally {
				await page.close();
			}
		});

		it('keeps the filters whole and in one line of their own while they fit in it, and the views go after them', async () => {
			// From the narrowest window where the three of them fit; under 1024 a small Select is as large as any other
			const page = await openFixture('ToolbarFixture', { theme, width: 1000, height: 800 });
			try {
				const natural = (await places(page)).filters;
				const whole = natural.reduce((sum, f) => sum + f.width, 0) + 2 * 16;
				for (const room of [whole + 2, whole + 60, whole + 132, whole + 200]) {
					await page.raw.setViewportSize({ width: Math.ceil(room) + 48, height: 800 });
					const { bar, search, filters, seg } = await places(page);
					expect(new Set(filters.map((f) => Math.round(f.top))).size, `${room}`).toBe(1);
					expect(filters.map((f) => Math.round(f.width))).toEqual(natural.map((f) => Math.round(f.width)));
					expect(filters[0].top).toBeGreaterThanOrEqual(search.bottom);
					expect(seg.bottom).toBeGreaterThan(filters[0].top);
					expect(Math.round(seg.right)).toBe(Math.round(bar.right));
				}
			} finally {
				await page.close();
			}
		});

		it('leaves the filters next to the search under 1024 too while they fit', async () => {
			const page = await openFixture('ToolbarFixture', { theme, width: 1000, height: 800 });
			try {
				const { search, filters, seg } = await places(page);
				for (const one of [...filters, seg]) expect(one.top).toBeLessThan(search.bottom);
			} finally {
				await page.close();
			}
		});

		it('goes on in another line when the filters do not fit in their own, and never leaves the page', async () => {
			const page = await openFixture('ToolbarFixture', { theme, width: 390, height: 800 });
			try {
				const { bar, filters } = await places(page);
				expect(new Set(filters.map((f) => Math.round(f.top))).size).toBeGreaterThan(1);
				for (const f of filters) expect(f.right).toBeLessThanOrEqual(bar.right + 0.5);
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
			} finally {
				await page.close();
			}
		});

		it('lays the head and every row on the same columns', async () => {
			const page = await openFixture('ListFixture', { theme, width: 1200, height: 800 });
			try {
				const lefts = await page.evaluate(() =>
					[document.querySelector('.t-wrows-head')!, ...document.querySelectorAll('.t-wrow')].map((r) => Array.from(r.children).map((c) => Math.round(c.getBoundingClientRect().left)))
				);
				for (const row of lefts.slice(1)) expect(row).toEqual(lefts[0]);
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1200);
			} finally {
				await page.close();
			}
		});

		it('aligns the numbers to the right, in one surface per row with no table lines', async () => {
			const page = await openFixture('ListFixture', { theme, width: 1200, height: 800 });
			try {
				const info = await page.evaluate(() => {
					const rows = Array.from(document.querySelectorAll<HTMLElement>('.t-wrow'));
					const nums = rows.map((r) => r.querySelector<HTMLElement>('.t-num')!.getBoundingClientRect().right);
					const surface = rows.map((r) => ({ bg: getComputedStyle(r).backgroundColor, border: getComputedStyle(r).borderTopWidth, h: Math.round(r.getBoundingClientRect().height) }));
					const gaps = rows.slice(1).map((r, i) => Math.round(r.getBoundingClientRect().top - rows[i].getBoundingClientRect().bottom));
					return { nums: nums.map(Math.round), surface, gaps, align: getComputedStyle(rows[0].querySelector('.t-num')!).textAlign };
				});
				expect(new Set(info.nums).size).toBe(1);
				expect(info.align).toBe('right');
				expect(info.gaps).toEqual([8, 8]);
				for (const s of info.surface) {
					expect(s.border).toBe('0px');
					expect(s.h).toBeGreaterThanOrEqual(64);
					expect(s.bg).not.toBe('rgba(0, 0, 0, 0)');
				}
			} finally {
				await page.close();
			}
		});

		it('outlines only the selected row with the accent', async () => {
			const page = await openFixture('ListFixture', { theme, width: 1200, height: 800 });
			try {
				const shadows = await page.evaluate(() => Array.from(document.querySelectorAll('.t-wrow')).map((r) => getComputedStyle(r).boxShadow));
				expect(shadows[0]).toBe('none');
				expect(shadows[1]).toContain('inset');
				expect(shadows[2]).toBe('none');
			} finally {
				await page.close();
			}
		});
	});
}

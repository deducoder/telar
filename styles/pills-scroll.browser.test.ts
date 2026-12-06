import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const phone = { width: 390, height: 600 } as const;

/** The row and its pills, in pixels of the screen, and whether it scrolls. */
const read = (page: Page, selector: string) =>
	page.raw.locator(selector).evaluate((row: HTMLElement) => {
		const box = row.getBoundingClientRect();
		const pills = Array.from(row.querySelectorAll<HTMLElement>('.t-pill')).map((pill) => {
			const { left, right, width } = pill.getBoundingClientRect();
			return { left: Math.round(left), right: Math.round(right), width: Math.round(width), natural: Math.round(pill.scrollWidth), on: pill.getAttribute('aria-pressed') === 'true', tint: getComputedStyle(pill).color };
		});
		const decor = ['::before', '::after'].map((at) => getComputedStyle(row, at).content).filter((content) => content !== 'none' && content !== 'normal');
		return { left: Math.round(box.left), right: Math.round(box.right), top: Math.round(box.top), scrolls: row.scrollWidth > row.clientWidth, bar: row.offsetHeight - row.clientHeight, decor, pills };
	});

for (const theme of behaviorThemes) {
	describe(`the row of pills that scrolls (${theme})`, () => {
		it('reaches both edges of the screen and is cut at the right one, with no arrows or shadows, when its pills do not fit', async () => {
			const page = await openFixture('ScrollPillsFixture', { ...phone, theme });
			try {
				const row = await read(page, '#many');
				expect([row.left, row.right]).toEqual([0, 390]);
				expect(row.scrolls).toBe(true);
				expect(row.bar).toBe(0);
				expect(row.decor).toEqual([]);
				expect(row.pills[0].left).toBe(16);
				expect(row.pills.at(-1)!.right).toBeGreaterThan(390);
			} finally {
				await page.close();
			}
		});

		it('keeps the marked pill marked when it slides, and stops its last pill at the margin of the page', async () => {
			const page = await openFixture('ScrollPillsFixture', { ...phone, theme });
			try {
				const before = await read(page, '#many');
				await page.raw.locator('#many').evaluate((row: HTMLElement) => {
					row.scrollLeft = row.scrollWidth;
				});
				const after = await read(page, '#many');
				expect(after.pills.at(-1)!.right).toBe(390 - 16);
				expect(after.pills[0]).toMatchObject({ on: true, tint: before.pills[0].tint });
				expect(after.pills.filter((pill) => pill.on)).toHaveLength(1);
			} finally {
				await page.close();
			}
		});

		it('keeps pills that fit together from the margin, each at its own width, and does not scroll', async () => {
			const page = await openFixture('ScrollPillsFixture', { ...phone, theme });
			try {
				const row = await read(page, '#few');
				expect(row.scrolls).toBe(false);
				expect(row.pills[0].left).toBe(16);
				expect(row.pills[1].left - row.pills[0].right).toBe(8);
				for (const pill of row.pills) expect(pill.width).toBe(pill.natural);
			} finally {
				await page.close();
			}
		});

		it('goes under a segmented control as the same row, edge to edge', async () => {
			const page = await openFixture('ScrollPillsFixture', { ...phone, theme });
			try {
				const seg = await page.rect('#filter .t-seg');
				const row = await read(page, '#filter .t-pills--scroll');
				expect(row.top).toBeGreaterThan(seg.bottom);
				expect([row.left, row.right]).toEqual([0, 390]);
				expect(row.pills[0].left).toBe(16);
			} finally {
				await page.close();
			}
		});
	});
}

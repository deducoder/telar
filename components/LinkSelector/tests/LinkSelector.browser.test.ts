import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 320, height: 640, touch: true } as const;

describe('a link selector on a narrow phone', () => {
	it('shows every label whole and scrolls sideways when they do not fit', async () => {
		const page = await openFixture('LinkSelectorFixture', { ...phone, props: { words: 'long', current: '2' } });
		try {
			const seen = await page.raw.evaluate(() => {
				const nav = document.querySelector('nav')!;
				const links = [...document.querySelectorAll<HTMLAnchorElement>('.t-seg > a')];
				return {
					cut: links.filter((link) => link.scrollWidth > link.clientWidth || getComputedStyle(link).whiteSpace !== 'nowrap').map((link) => link.textContent),
					lines: links.map((link) => Math.round(link.getBoundingClientRect().height)),
					scrolls: nav.scrollWidth > nav.clientWidth && getComputedStyle(nav).overflowX === 'auto',
					page: document.documentElement.scrollWidth <= innerWidth
				};
			});
			expect(seen.cut).toEqual([]);
			expect(new Set(seen.lines).size).toBe(1);
			expect(seen.scrolls).toBe(true);
			expect(seen.page).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('keeps the indicator on the marked link, and the marked link in view', async () => {
		const page = await openFixture('LinkSelectorFixture', { ...phone, props: { words: 'long', current: '3' } });
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-seg-ind')!.getAnimations().length === 0);
			const placed = await page.raw.evaluate(() => {
				const nav = document.querySelector('nav')!.getBoundingClientRect();
				const marked = document.querySelector('.t-seg > a[aria-current="page"]')!.getBoundingClientRect();
				const ind = document.querySelector('.t-seg-ind')!;
				// The indicator is drawn by a clip of its box: the part it shows is where the marked link is
				const box = ind.getBoundingClientRect();
				const sides = getComputedStyle(ind).clipPath.match(/inset\((.*?)(?: round|\))/)![1].trim().split(/\s+/);
				const [, right = sides[0], , left = right] = sides;
				const px = (value: string) => (value.endsWith('%') ? (parseFloat(value) / 100) * box.width : parseFloat(value));
				const shown = { left: box.left + px(left), right: box.right - px(right) };
				return { marked: { left: marked.left, right: marked.right }, shown, nav: { left: nav.left, right: nav.right } };
			});
			expect(placed.shown.left).toBeCloseTo(placed.marked.left, 0);
			expect(placed.shown.right).toBeCloseTo(placed.marked.right, 0);
			expect(placed.marked.left).toBeGreaterThanOrEqual(placed.nav.left - 1);
			expect(placed.marked.right).toBeLessThanOrEqual(placed.nav.right + 1);
		} finally {
			await page.close();
		}
	});
});

describe('a link selector of three short pages on a 390 phone', () => {
	it('fills the width with three equal parts and does not scroll when the longest name fits a third with 12 on each side', async () => {
		const page = await openFixture('LinkSelectorFixture', { width: 390, height: 844, touch: true, props: { words: 'three', current: '0' } });
		try {
			const seen = await page.raw.evaluate(() => {
				const nav = document.querySelector('nav')!;
				const seg = nav.querySelector<HTMLElement>('.t-seg')!;
				const links = [...seg.querySelectorAll<HTMLAnchorElement>(':scope > a')];
				const range = document.createRange();
				const text = Math.max(
					...links.map((link) => {
						range.selectNodeContents(link);
						return range.getBoundingClientRect().width;
					})
				);
				return {
					text,
					third: (nav.clientWidth - 8) / 3,
					nav: nav.getBoundingClientRect().width,
					column: nav.parentElement!.clientWidth - 32,
					scrolls: nav.scrollWidth > nav.clientWidth,
					widths: links.map((link) => Math.round(link.getBoundingClientRect().width))
				};
			});
			expect(seen.text + 24).toBeLessThanOrEqual(seen.third);
			expect(Math.round(seen.nav)).toBe(Math.round(seen.column));
			expect(seen.scrolls).toBe(false);
			expect(new Set(seen.widths).size).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('a link selector straight in the body of a sheet whose content does not fit', () => {
	it('keeps its full height and its links can be tapped', async () => {
		const page = await openFixture('LinkSelectorFixture', { width: 390, height: 844, touch: true, props: { sheet: '1' } });
		try {
			await page.raw.waitForSelector('.t-sheet nav.t-seg-scroll', { state: 'attached' });
			// The body of the sheet scrolls to the selector, the way a finger would bring it into view
			await page.raw.evaluate(() => document.querySelector('.t-sheet nav')!.scrollIntoView({ block: 'center' }));
			await page.raw.waitForTimeout(400);
			const seen = await page.raw.evaluate(() => {
				const nav = document.querySelector('.t-sheet nav')!;
				const links = [...nav.querySelectorAll<HTMLAnchorElement>('.t-seg > a')];
				return {
					height: Math.round(nav.getBoundingClientRect().height),
					whole: Math.round(nav.getBoundingClientRect().height) >= Math.round(nav.scrollHeight),
					hit: links.map((link) => {
						const box = link.getBoundingClientRect();
						return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('a') === link;
					})
				};
			});
			expect(seen.height).toBeGreaterThanOrEqual(40);
			expect(seen.whole).toBe(true);
			expect(seen.hit).toEqual([true, true]);
		} finally {
			await page.close();
		}
	});
});

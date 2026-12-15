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

describe('a link selector whose longest page is the chosen one', () => {
	const measure = async (words: string, current: string, width = 390) => {
		const page = await openFixture('LinkSelectorFixture', { width, height: 844, touch: true, props: { words, current } });
		try {
			await page.raw.evaluate(() => document.fonts.ready);
			return await page.raw.evaluate(() => {
				const nav = document.querySelector('nav')!;
				const seg = nav.querySelector<HTMLElement>('.t-seg')!;
				const range = document.createRange();
				return {
					scrolls: nav.scrollWidth > nav.clientWidth,
					scrolled: nav.scrollLeft,
					bar: [seg.getBoundingClientRect().left, seg.getBoundingClientRect().width].map(Math.round),
					links: [...seg.querySelectorAll<HTMLAnchorElement>(':scope > a')].map((link) => [link.getBoundingClientRect().left, link.getBoundingClientRect().width].map(Math.round)),
					// Where the middle of each name is: the name itself is wider in the weight of the chosen one
					names: [...seg.querySelectorAll<HTMLAnchorElement>(':scope > a')].map((link) => {
						range.selectNodeContents(link.firstChild!);
						const box = range.getBoundingClientRect();
						return Math.round(box.left + box.width / 2);
					})
				};
			});
		} finally {
			await page.close();
		}
	};

	// At 378 a third leaves 88.7 for a name with 12 on each side: the longest one measures 88 in the weight of the others and
	// 89.5 in the weight of the chosen one, so only its own weight made it not fit.
	for (const width of [390, 378]) {
		it(`measures the same and keeps each name in its place with any of its three pages chosen, and does not slide (${width})`, async () => {
			const [first, second, third] = [await measure('tight', '0', width), await measure('tight', '1', width), await measure('tight', '2', width)];
			for (const one of [first, second, third]) {
				expect(one.scrolls).toBe(false);
				expect(one.scrolled).toBe(0);
				expect(one.bar).toEqual([16, width - 32]);
			}
			expect(second.links).toEqual(first.links);
			expect(third.links).toEqual(first.links);
			expect(second.names).toEqual(first.names);
			expect(third.names).toEqual(first.names);
		});
	}

	it('still slides when its pages do not fit, and measures the same with its longest page chosen or another', async () => {
		const [first, longest] = [await measure('long', '0'), await measure('long', '2')];
		expect(first.scrolls).toBe(true);
		expect(longest.scrolls).toBe(true);
		expect(longest.bar[1]).toBe(first.bar[1]);
		expect(longest.links.map(([, width]) => width)).toEqual(first.links.map(([, width]) => width));
	});

	it('names each link once: the room kept for the weight of the chosen one is not read', async () => {
		const page = await openFixture('LinkSelectorFixture', { width: 390, height: 844, touch: true, props: { words: 'tight', current: '0' } });
		try {
			expect(await page.raw.getByRole('link', { name: 'Promociones', exact: true }).count()).toBe(1);
			expect(await page.raw.locator('.t-seg > a').last().innerText()).toBe('Promociones');
			// The name stays in the middle of its 44
			const link = await page.rect('.t-seg > a:last-of-type');
			const name = await page.raw.evaluate(() => {
				const range = document.createRange();
				range.selectNodeContents(document.querySelector('.t-seg > a:last-of-type')!.firstChild!);
				const box = range.getBoundingClientRect();
				return box.top + box.height / 2;
			});
			expect(Math.abs(name - (link.top + link.height / 2))).toBeLessThanOrEqual(1);
		} finally {
			await page.close();
		}
	});
});

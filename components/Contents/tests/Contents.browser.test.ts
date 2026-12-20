import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

/**
 * The box is scrolled from end to end by 24 and, at every stop, the headers are looked at: each whole inside the box, and nothing drawn
 * over it at its left, its middle and its right. What it returns is what fails (nothing, if all is well) and where the headers were.
 */
const walk = (page: FixturePage) =>
	page.raw.evaluate(async () => {
		const box = document.getElementById('box')!;
		const heads = [...box.querySelectorAll<HTMLElement>('.t-contents-head')];
		const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
		const end = box.scrollHeight - box.clientHeight;
		const wrong: string[] = [];
		const stops: number[][] = [];
		for (let at = 0; ; at = Math.min(end, at + 24)) {
			box.scrollTop = at;
			await frame();
			const around = box.getBoundingClientRect();
			const places = heads.map((head) => head.getBoundingClientRect());
			heads.forEach((head, index) => {
				const own = places[index];
				const name = head.textContent!.replace(/\s+/g, ' ').trim();
				if (own.top < around.top - 0.5 || own.bottom > around.bottom + 0.5) wrong.push(`${at}: ${name} is out of view`);
				for (const x of [own.left + 2, own.left + own.width / 2, own.right - 2]) {
					const hit = document.elementFromPoint(x, own.top + own.height / 2);
					if (hit !== head && !head.contains(hit)) wrong.push(`${at}: ${hit?.textContent?.trim().slice(0, 20)} is over ${name}`);
				}
			});
			stops.push([places[0].top - around.top, places[1].top - places[0].bottom, around.bottom - places[1].bottom]);
			if (at >= end) break;
		}
		return { end, wrong: wrong.slice(0, 5), first: stops[0], last: stops.at(-1)! };
	});

describe('Contents in a box that scrolls', () => {
	it('keeps its headers whole and in view at every place, the first at the top and the next under it or at the bottom', async () => {
		const page = await openFixture('ContentsComponentFixture');
		try {
			for (const open of [0, 1]) {
				if (open === 1) await page.raw.locator('button.t-contents-head', { hasText: 'Piezas' }).click();
				const seen = await walk(page);
				expect(seen.end, `${open}`).toBeGreaterThan(100);
				expect(seen.wrong, `${open}`).toEqual([]);
				// The first header ends at the top of the box
				expect(seen.last[0], `${open}`).toBeCloseTo(0, 0);
				if (open === 0) expect(seen.first[2]).toBeCloseTo(0, 0);
				else expect(seen.last[1]).toBeCloseTo(0, 0);
			}
		} finally {
			await page.close();
		}
	});

	it('shows a section from its first family when it is opened after the other was read to its end', async () => {
		const page = await openFixture('ContentsComponentFixture');
		try {
			await page.raw.evaluate(() => {
				const box = document.getElementById('box')!;
				box.scrollTop = box.scrollHeight;
			});
			await page.raw.locator('button.t-contents-head', { hasText: 'Piezas' }).click();
			const under = await page.raw.evaluate(() => {
				const head = [...document.querySelectorAll('.t-contents-head')].find((one) => one.textContent!.includes('Piezas'))!;
				return head.nextElementSibling!.firstElementChild!.getBoundingClientRect().top - head.getBoundingClientRect().bottom;
			});
			expect(under).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});

	it('shows a section from its first family when it is opened after the other was read to its end, also where the list goes by with the page', async () => {
		const page = await openFixture('ContentsComponentFixture', { props: { scroll: 'page' }, height: 600 });
		try {
			await page.raw.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
			await page.raw.locator('button.t-contents-head', { hasText: 'Piezas' }).click();
			const under = await page.raw.evaluate(() => {
				const head = [...document.querySelectorAll('.t-contents-head')].find((one) => one.textContent!.includes('Piezas'))!;
				return head.nextElementSibling!.firstElementChild!.getBoundingClientRect().top - head.getBoundingClientRect().bottom;
			});
			expect(under).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});

	it('does not leave behind a header the link that takes the focus', async () => {
		const page = await openFixture('ContentsComponentFixture');
		try {
			const link = page.raw.locator('a', { hasText: /^Color 5$/ });
			// Behind the header of the top, the one of its section
			await link.evaluate((one) => {
				const box = document.getElementById('box')!;
				box.scrollTop += one.getBoundingClientRect().top - box.getBoundingClientRect().top - 10;
			});
			const free = () =>
				link.evaluate((one) => {
					const own = one.getBoundingClientRect();
					return [own.top + 2, own.bottom - 2].every((y) => one.contains(document.elementFromPoint(own.left + own.width / 2, y)));
				});
			expect(await free()).toBe(false);
			await link.focus();
			expect(await free()).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('brings the open page into view in the box it scrolls in, clear of its headers', async () => {
		for (const current of ['#forma-6', '#capa-8']) {
			const page = await openFixture('ContentsComponentFixture', { props: { current } });
			try {
				const seen = await page.raw.evaluate(() => {
					const box = document.getElementById('box')!.getBoundingClientRect();
					const link = document.querySelector('a[aria-current="page"]')!.getBoundingClientRect();
					const heads = [...document.querySelectorAll('.t-contents-head')].map((head) => head.getBoundingClientRect());
					const above = Math.max(box.top, ...heads.filter((head) => head.top < link.top).map((head) => head.bottom));
					const below = Math.min(box.bottom, ...heads.filter((head) => head.top > link.top).map((head) => head.top));
					return { top: link.top - above, bottom: below - link.bottom };
				});
				expect(seen.top, current).toBeGreaterThanOrEqual(0);
				expect(seen.bottom, current).toBeGreaterThanOrEqual(0);
			} finally {
				await page.close();
			}
		}
	});

	it('does not move the page to show the open page when the list goes by with the page', async () => {
		const page = await openFixture('ContentsComponentFixture', { props: { scroll: 'page', current: '#capa-8' }, height: 600 });
		try {
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

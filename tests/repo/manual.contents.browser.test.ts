import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from './browser/harness';

afterAll(closeHarness);

/** The headings of the page itself, the ones its list is made of: the h2 and the h3 that are not inside an example. */
const own = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const main = document.querySelector('.main')!;
		return [...main.querySelectorAll('h2, h3')]
			.filter((heading) => !heading.parentElement?.closest('[data-state], [data-theme]') || !main.contains(heading.parentElement.closest('[data-state], [data-theme]')))
			.map((heading) => ({ title: [...heading.childNodes].filter((node) => !(node instanceof Element && node.matches('a.anchor'))).map((node) => node.textContent).join('').trim(), id: heading.id, sub: heading.tagName === 'H3' }));
	});
const marked = (page: FixturePage) => page.raw.$$eval('nav[aria-label="En esta página"] a[aria-current]', (links) => links.map((link) => link.textContent));
const topOf = (page: FixturePage, id: string) => page.raw.evaluate((target) => document.getElementById(target)!.getBoundingClientRect().top, id);
const scrollTo = (page: FixturePage, y: number) => page.raw.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y);
const yOf = (page: FixturePage, id: string, margin: number) => page.raw.evaluate(([target, gap]) => document.getElementById(target as string)!.getBoundingClientRect().top + window.scrollY - (gap as number), [id, margin]);

for (const theme of ['light', 'dark'] as const) {
	describe(`On this page in the manual on a desktop (${theme})`, () => {
		it('is the rail at the right, 224 wide, with a link for each h2 and h3 of the page', async () => {
			const page = await openManual('foundations/screen-flows', { width: 1440, height: 900, theme });
			try {
				const headings = await own(page);
				expect(headings.length).toBeGreaterThan(8);
				expect(headings.some((one) => one.sub)).toBe(true);
				const links = await page.raw.$$eval('aside.toc nav a', (nodes) => nodes.map((node) => ({ title: node.textContent, href: node.getAttribute('href'), sub: node.classList.contains('t-toc-sub') })));
				expect(links).toEqual(headings.map((one) => ({ title: one.title, href: `#${one.id}`, sub: one.sub })));
				expect(await page.raw.textContent('aside.toc .t-toc-h')).toBe('En esta página');
				const box = await page.rect('aside.toc nav');
				expect([Math.round(box.width), Math.round(box.right)]).toEqual([224, 1440 - 24]);
				expect(await page.raw.locator('.t-tocrow').count()).toBe(0);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				// Every heading has a stable id, made of its text
				expect(headings.every((one) => /^[a-z0-9-]+$/.test(one.id))).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('marks the section on screen as the page goes down, in the accent of the mode', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				expect(await marked(page)).toEqual(['Pill and segmented']);
				const second = (await own(page))[3];
				await scrollTo(page, await yOf(page, second.id, 80));
				await page.raw.waitForFunction((title) => document.querySelector('aside.toc a[aria-current]')?.textContent === title, second.title);
				expect(await marked(page)).toEqual([second.title]);
				const accent = await page.raw.evaluate(() => {
					const probe = document.createElement('i');
					probe.style.color = 'var(--accent)';
					document.querySelector('.telar')!.append(probe);
					const color = getComputedStyle(probe).color;
					probe.remove();
					return color;
				});
				expect(await page.raw.$eval('aside.toc a[aria-current]', (link) => getComputedStyle(link).color)).toBe(accent);
			} finally {
				await page.close();
			}
		});

		it('takes the page to the section that is chosen, under the bar, and keeps it in the address', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme, reducedMotion: true });
			try {
				const target = (await own(page))[4];
				await page.raw.locator('aside.toc a', { hasText: target.title }).click();
				await page.raw.waitForFunction((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 80) < 1, target.id);
				expect(await marked(page)).toEqual([target.title]);
				const address = new URL(page.raw.url());
				expect(address.hash).toBe(`#${target.id}`);
				expect(address.search).toContain('doc=components%2Fselection');
				// The bar stays above the heading
				expect((await page.rect('header.t-topbar')).bottom).toBeLessThanOrEqual(await topOf(page, target.id));
			} finally {
				await page.close();
			}
		});

		it('opens the page at the section its address names', async () => {
			const first = await openManual('components/selection', { width: 1440, height: 900, theme, reducedMotion: true });
			try {
				const target = (await own(first))[5];
				await first.raw.goto(`${first.raw.url().replace(/#.*/, '')}#${target.id}`);
				await first.raw.reload();
				await first.raw.waitForSelector('html[data-ready="1"]');
				await first.raw.waitForFunction((id) => Math.abs((document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) - 80) < 1, target.id);
				expect(await marked(first)).toEqual([target.title]);
			} finally {
				await first.close();
			}
		});

		it('draws nothing for a page with fewer than two sections', async () => {
			const page = await openManual('components/locked-row', { width: 1440, height: 900, theme });
			try {
				expect(await page.raw.locator('aside.toc, .t-tocrow').count()).toBe(0);
			} finally {
				await page.close();
			}
		});
	});

	describe(`On this page in the manual on a phone (${theme})`, () => {
		it('is a row under the title that says the section on screen and stays under the bar while the page goes by', async () => {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true });
			try {
				expect(await page.raw.locator('aside.toc, nav[aria-label="En esta página"]').count()).toBe(0);
				const row = page.raw.locator('.tocrow .t-tocrow');
				expect((await row.textContent())?.trim()).toBe('En esta páginaPill and segmented');
				expect((await page.rect('h1')).bottom).toBeLessThanOrEqual((await page.rect('.t-tocrow')).top);
				expect((await page.rect('.t-tocrow')).height).toBe(56);
				const second = (await own(page))[2];
				await scrollTo(page, await yOf(page, second.id, 144));
				await page.raw.waitForFunction((title) => document.querySelector('.t-tocrow b')?.textContent === title, second.title);
				const bar = await page.rect('header.t-topbar');
				const stuck = await page.rect('.t-tocrow');
				expect(Math.round(stuck.top - bar.bottom)).toBe(8);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('opens a sheet with the sections of the page, the current one marked, when the row is tapped', async () => {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true });
			try {
				const headings = await own(page);
				await page.raw.locator('.t-tocrow').tap();
				await page.raw.waitForSelector('.t-sheet nav.t-toc--sheet');
				expect(await page.raw.textContent('.t-sheet-head h4')).toBe('En esta página');
				expect(await page.raw.$$eval('.t-sheet nav a', (links) => links.map((link) => link.textContent))).toEqual(headings.map((one) => one.title));
				expect(await page.raw.$$eval('.t-sheet nav a[aria-current]', (links) => links.map((link) => link.textContent))).toEqual([headings[0].title]);
			} finally {
				await page.close();
			}
		});

		it('closes the sheet and takes the page to the section that is tapped, under the bar and the row', async () => {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true, reducedMotion: true });
			try {
				const target = (await own(page))[4];
				await page.raw.locator('.t-tocrow').tap();
				await page.raw.locator('.t-sheet nav a', { hasText: target.title }).tap();
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				await page.raw.waitForFunction((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 144) < 1, target.id);
				expect((await page.raw.textContent('.t-tocrow'))?.trim()).toBe(`En esta página${target.title}`);
				expect((await page.rect('.t-tocrow')).bottom).toBeLessThanOrEqual(await topOf(page, target.id));
				expect(new URL(page.raw.url()).hash).toBe(`#${target.id}`);
			} finally {
				await page.close();
			}
		});
	});
}

describe('On this page between the phone and the wide screen', () => {
	for (const width of [720, 800, 1023]) {
		it(`is the row, since the rail has no room before 1024, at ${width}`, async () => {
			const page = await openManual('components/selection', { width, height: 844 });
			try {
				expect(await page.raw.locator('aside.toc').count()).toBe(0);
				expect(await page.raw.locator('.t-tocrow').count()).toBe(1);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				const target = (await own(page))[3];
				await page.raw.locator('.t-tocrow').click();
				await page.raw.locator('.t-sheet nav a', { hasText: target.title }).click();
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				await page.raw.waitForFunction((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 152) < 1, target.id);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('is the rail from 1024', async () => {
		const page = await openManual('components/selection', { width: 1024, height: 844 });
		try {
			expect(await page.raw.locator('aside.toc nav a').count()).toBeGreaterThan(1);
			expect(await page.raw.locator('.t-tocrow').count()).toBe(0);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});
});

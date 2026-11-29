import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, openPiece, type FixturePage, behaviorThemes } from './browser/harness';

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

for (const theme of behaviorThemes) {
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
				expect(await page.raw.locator('.t-tocrow, .t-tocbar:not([data-demo] *)').count()).toBe(0);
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
			const page = await openPiece('SidePanel', { width: 1440, height: 900, theme });
			try {
				expect(await page.raw.locator('aside.toc, .t-tocrow, .tocrow').count()).toBe(0);
			} finally {
				await page.close();
			}
		});
	});

	describe(`On this page in the manual on a phone (${theme})`, () => {
		const named = (page: FixturePage) => page.raw.$$eval('.tocrow .t-tocbar-name b, .tocrow .t-tocbar-name small', (nodes) => nodes.map((node) => node.textContent));
		const says = (page: FixturePage, title: string) => page.raw.waitForFunction((expected) => document.querySelector('.tocrow .t-tocbar b')?.textContent === expected, title);

		it('is the bar with progress under the title, which says the section on screen and stays right under the top bar while the page goes by', async () => {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true });
			try {
				expect(await page.raw.locator('aside.toc, .t-tocrow').count()).toBe(0);
				const headings = await own(page);
				expect(await named(page)).toEqual([headings[0].title, `1 de ${headings.length}`]);
				expect(await page.raw.locator('.tocrow .t-tocbar-segs i').count()).toBe(headings.length);
				expect((await page.rect('h1')).bottom).toBeLessThanOrEqual((await page.rect('.t-tocbar')).top);
				const second = headings[2];
				await scrollTo(page, await yOf(page, second.id, 136));
				await says(page, second.title);
				expect(await named(page)).toEqual([second.title, `3 de ${headings.length}`]);
				const bar = await page.rect('header.t-topbar');
				const stuck = await page.rect('.t-tocbar');
				expect([Math.round(stuck.top - bar.bottom), Math.round(stuck.left), Math.round(stuck.width)]).toEqual([0, 0, 390]);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('goes through its sections with the arrows, leaving each heading under the two bars, with the address keeping it', async () => {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true, reducedMotion: true });
			try {
				const headings = await own(page);
				for (const one of headings.slice(1, 4)) {
					await page.raw.locator('.tocrow').getByRole('button', { name: 'Sección siguiente' }).tap();
					await says(page, one.title);
					await page.raw.waitForFunction((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 136) < 1, one.id);
					expect((await page.rect('.t-tocbar')).bottom).toBeLessThanOrEqual(await topOf(page, one.id));
					expect(new URL(page.raw.url()).hash).toBe(`#${one.id}`);
				}
				await page.raw.locator('.tocrow').getByRole('button', { name: 'Sección anterior' }).tap();
				await says(page, headings[2].title);
			} finally {
				await page.close();
			}
		});

		it('opens the list under the bar, over the page and under the top bar, with no sheet, and goes to the section chosen in it', async () => {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true, reducedMotion: true });
			try {
				const headings = await own(page);
				await page.raw.locator('.tocrow .t-tocbar-name').tap();
				await page.raw.waitForSelector('.t-tocbar-list');
				expect(await page.raw.locator('.t-sheet, .t-veil').count()).toBe(0);
				expect(await page.raw.$$eval('.t-tocbar-list a', (links) => links.map((link) => link.textContent))).toEqual(headings.map((one) => one.title));
				expect(await page.raw.evaluate(() => {
					const box = document.querySelector('.t-tocbar-list')!.getBoundingClientRect();
					return [20, box.height - 20].every((y) => document.elementFromPoint(box.left + box.width / 2, box.top + y)?.closest('.t-tocbar-list') !== null);
				})).toBe(true);
				const target = headings[4];
				await page.raw.locator('.t-tocbar-list a', { hasText: target.title }).tap();
				await page.raw.waitForSelector('.t-tocbar-list', { state: 'detached' });
				await page.raw.waitForFunction((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 136) < 1, target.id);
				await says(page, target.title);
				expect(new URL(page.raw.url()).hash).toBe(`#${target.id}`);
			} finally {
				await page.close();
			}
		});

		it('leaves only the name of a page with one section, and no bar on a page with none', async () => {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true });
			try {
				const first = (await own(page))[0];
				const keep = (count: number) => page.raw.evaluate((left) => [...document.querySelectorAll('.main h2[id], .main h3[id]')].filter((one) => !one.closest('[data-demo], [data-state]')).slice(left).forEach((one) => one.remove()), count);
				await keep(1);
				await page.raw.waitForFunction(() => document.querySelector('.tocrow .t-tocbar button') === null);
				expect((await page.raw.textContent('.tocrow'))?.trim()).toBe(first.title);
				await keep(0);
				await page.raw.waitForSelector('.tocrow', { state: 'detached' });
			} finally {
				await page.close();
			}
		});
	});
}

describe('On this page between the phone and the wide screen', () => {
	for (const width of [720, 800, 1023]) {
		it(`is the bar with progress, since the rail has no room before 1024, at ${width}`, async () => {
			const page = await openManual('components/selection', { width, height: 844, reducedMotion: true });
			try {
				expect(await page.raw.locator('aside.toc, .t-tocrow').count()).toBe(0);
				expect(await page.raw.locator('.tocrow .t-tocbar').count()).toBe(1);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				const target = (await own(page))[3];
				await page.raw.locator('.t-tocbar-name').click();
				await page.raw.locator('.t-tocbar-list a', { hasText: target.title }).click();
				await page.raw.waitForSelector('.t-tocbar-list', { state: 'detached' });
				await page.raw.waitForFunction((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 144) < 1, target.id);
				expect(Math.round((await page.rect('.t-tocbar')).top - (await page.rect('header.t-topbar')).bottom)).toBe(0);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('is the rail from 1024', async () => {
		const page = await openManual('components/selection', { width: 1024, height: 844 });
		try {
			expect(await page.raw.locator('aside.toc nav a').count()).toBeGreaterThan(1);
			expect(await page.raw.locator('.t-tocrow, .tocrow').count()).toBe(0);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});
});

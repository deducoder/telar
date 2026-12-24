import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, openPiece, type FixturePage, behaviorThemes } from '../browser/harness';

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

		it('takes the page to the section that is chosen, under the top bar and the bar of the sections, and keeps it in the address', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme, reducedMotion: true });
			try {
				const target = (await own(page))[4];
				await page.raw.locator('aside.toc a', { hasText: target.title }).click();
				await page.raw.waitForFunction((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 144) < 1, target.id);
				expect(await marked(page)).toEqual([target.title]);
				const address = new URL(page.raw.url());
				expect(address.hash).toBe(`#${target.id}`);
				expect(address.search).toContain('doc=components%2Fselection');
				// The two bars stay above the heading
				expect((await page.rect('.tocrow .t-tocbar')).bottom).toBeLessThanOrEqual(await topOf(page, target.id));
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
				await first.raw.waitForFunction((id) => Math.abs((document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) - 144) < 1, target.id);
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

	describe(`The bar of the sections in the manual (${theme})`, () => {
		const line = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('.tocrow .t-tocbar small')?.textContent);
		const passTitle = async (page: FixturePage) => scrollTo(page, await page.raw.evaluate(() => document.querySelector('h1')!.getBoundingClientRect().bottom + window.scrollY));

		it('goes in the column of the page beside the rail on a desktop, with no button or arrows, says the crumbs as links once the title has gone and follows the sections chosen in the rail', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme, reducedMotion: true });
			try {
				const headings = await own(page);
				const column = await page.rect('.main');
				const bar = await page.rect('.tocrow .t-tocbar');
				expect(bar.left).toBeGreaterThanOrEqual(column.left - 0.5);
				expect(bar.right).toBeLessThanOrEqual(column.right + 0.5);
				expect(await page.raw.locator('.tocrow .t-tocbar button, .tocrow .t-tocbar a').count()).toBe(0);
				expect(await line(page)).toBe(`1 de ${headings.length}`);
				await passTitle(page);
				const crumb = (await page.raw.textContent('[data-crumb]'))!.trim();
				await page.raw.waitForFunction((expected) => document.querySelector('.tocrow .t-tocbar small')?.textContent === expected, `${crumb} · 1 de ${headings.length}`);
				// The same crumbs, whose group is a link: the only thing of the bar that leads somewhere
				expect(await page.raw.locator('.tocrow .t-tocbar .t-crumbs li').evaluateAll((all) => all.map((one) => one.querySelector('a, [aria-current]')!.textContent).join(' / '))).toBe(crumb);
				expect(await page.raw.locator('.tocrow .t-tocbar button').count()).toBe(0);
				expect(await page.raw.locator('.tocrow .t-tocbar a:visible').count()).toBe(1);
				const stuck = await page.rect('.tocrow .t-tocbar');
				expect(Math.round(stuck.top - (await page.rect('header.t-topbar')).bottom)).toBe(0);
				for (const one of headings.slice(1, 3)) {
					await page.raw.locator('aside.toc a', { hasText: one.title }).first().click();
					await page.raw.waitForFunction((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 144) < 1, one.id);
					await page.raw.waitForFunction((title) => document.querySelector('.tocrow .t-tocbar b')?.textContent === title, one.title);
					expect((await page.rect('.tocrow .t-tocbar')).bottom).toBeLessThanOrEqual(await topOf(page, one.id));
				}
				// The person takes the page back up: the title returns and the crumbs go
				await page.raw.mouse.move(700, 500);
				await page.raw.mouse.wheel(0, -100000);
				await page.raw.waitForFunction((expected) => document.querySelector('.tocrow .t-tocbar small')?.textContent === expected, `1 de ${headings.length}`);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('says the crumbs on a phone once the title has gone, and a tap on it opens nothing', async () => {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true, reducedMotion: true });
			try {
				const headings = await own(page);
				const crumb = (await page.raw.textContent('[data-crumb]'))!.trim();
				expect(await line(page)).toBe(`1 de ${headings.length}`);
				await passTitle(page);
				await page.raw.waitForFunction((expected) => document.querySelector('.tocrow .t-tocbar small')?.textContent === expected, `${crumb} · 1 de ${headings.length}`);
				expect(await page.raw.locator('.tocrow .t-tocbar small').innerText()).toBe(`${crumb} · 1 de ${headings.length}`);
				expect(await page.raw.locator('.tocrow .t-tocbar a:visible').count()).toBe(0);
				await page.raw.locator('.tocrow .t-tocbar-name').tap();
				await page.raw.evaluate(() => new Promise((done) => setTimeout(done, 300)));
				expect(await page.raw.locator('.t-sheet').count()).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('leads to the first page of the group with its level, in the mode the address asked for', async () => {
			for (const [path, group, first] of [['components/selection', 'Components', 'Buttons'], ['foundations/radius', 'Foundations', 'Brand palette']]) {
				const page = await openManual(path, { width: 1440, height: 900, theme, reducedMotion: true });
				try {
					await own(page);
					await passTitle(page);
					await page.raw.locator('.tocrow .t-crumbs a', { hasText: group }).click();
					await page.raw.waitForFunction((title) => document.querySelector('h1')?.textContent === title, first);
					expect(new URL(page.raw.url()).searchParams.get('theme')).toBe(theme);
					expect(await page.raw.evaluate(() => window.scrollY)).toBe(0);
				} finally {
					await page.close();
				}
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
				const crumb = (await page.raw.textContent('[data-crumb]'))!.trim();
				expect(await named(page)).toEqual([second.title, `${crumb} · 3 de ${headings.length}`]);
				const bar = await page.rect('header.t-topbar');
				const stuck = await page.rect('.t-tocbar');
				expect([Math.round(stuck.top - bar.bottom), Math.round(stuck.left), Math.round(stuck.width)]).toEqual([0, 0, 390]);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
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
		it(`is the bar with progress and no rail, since the rail has no room before 1024, and a tap on it opens nothing, at ${width}`, async () => {
			const page = await openManual('components/selection', { width, height: 844, reducedMotion: true });
			try {
				expect(await page.raw.locator('aside.toc, .t-tocrow').count()).toBe(0);
				expect(await page.raw.locator('.tocrow .t-tocbar').count()).toBe(1);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				expect(await page.raw.locator('.t-tocbar button, .t-tocbar a').count()).toBe(0);
				await page.raw.locator('.t-tocbar-name').click();
				await page.raw.evaluate(() => new Promise((done) => setTimeout(done, 300)));
				expect(await page.raw.locator('.t-sheet').count()).toBe(0);
				const target = (await own(page))[3];
				await scrollTo(page, await yOf(page, target.id, 144));
				await page.raw.waitForFunction((title) => document.querySelector('.tocrow .t-tocbar b')?.textContent === title, target.title);
				expect(Math.round((await page.rect('.t-tocbar')).top - (await page.rect('header.t-topbar')).bottom)).toBe(0);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('is the rail from 1024, with the bar beside it in the column of the page and no arrows', async () => {
		const page = await openManual('components/selection', { width: 1024, height: 844 });
		try {
			expect(await page.raw.locator('aside.toc nav a').count()).toBeGreaterThan(1);
			expect(await page.raw.locator('.t-tocrow').count()).toBe(0);
			expect(await page.raw.locator('.main .tocrow .t-tocbar').count()).toBe(1);
			expect(await page.raw.locator('.tocrow .t-iconbtn').count()).toBe(0);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});
});

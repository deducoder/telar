import type { Page } from 'playwright';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

/** Start has the pages of Components open: opens the ones of Foundations, as a person does before choosing one. */
const unfold = (page: FixturePage, press: 'click' | 'tap') => page.raw.locator('nav[aria-label="Documentación"] button.t-contents-head', { hasText: 'Tipografía' })[press]();

const DESKTOP = { width: 1440, height: 900 };

describe('a link of the manual opened with command or control', () => {
	// Command on a Mac and Control elsewhere: the key the system of the person opens a new tab with
	it('opens its page in another tab and leaves this one as it was', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			const before = page.raw.url();
			await unfold(page, 'click');
			const link = page.raw.locator('.menu a', { hasText: 'Typography' });
			// Chromium loses a few of these tabs on a loaded machine, on a page with only a link too: the person would press again. A page that
			// kept the click for itself would open none, however many times it is pressed
			await page.raw.evaluate(() => {
				const left: boolean[] = ((window as unknown as { __left: boolean[] }).__left = []);
				// Last, after everything of the page that could keep it
				addEventListener('click', (event) => left.push(!event.defaultPrevented && (event.ctrlKey || event.metaKey) && !!(event.target as Element).closest('a[href*="foundations/typography"]')));
			});
			let tab: Page | undefined;
			for (let tries = 1; !tab && tries <= 5; tries++) {
				[tab] = await Promise.all([page.raw.context().waitForEvent('page', { timeout: 5000 }).catch(() => undefined), link.click({ modifiers: ['ControlOrMeta'] })]);
				// Every press is left to the browser, the one whose tab was lost too: only the browser can lose it
				expect(await page.raw.evaluate(() => (window as unknown as { __left: boolean[] }).__left)).toEqual(Array(tries).fill(true));
			}
			if (!tab) throw new Error('no tab opens');
			await tab.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await tab.textContent('h1')).toBe('Typography');
			expect(page.raw.url()).toBe(before);
			expect(await page.raw.textContent('h1')).toBe('Start');
			await tab.close();
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('another page of the manual opened from a page whose address asks for a theme', () => {
	it('keeps that theme and carries it in its address', async () => {
		const page = await openManual('start', { ...DESKTOP, theme: 'dark' });
		try {
			await unfold(page, 'click');
			await page.raw.locator('.menu a', { hasText: 'Typography' }).click();
			await page.raw.waitForURL(/doc=foundations\/typography/);
			await page.raw.waitForFunction(() => document.querySelector('h1')?.textContent === 'Typography');
			expect(new URL(page.raw.url()).searchParams.get('theme')).toBe('dark');
			expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe('dark');
		} finally {
			await page.close();
		}
	}, 60000);
});

const PHONE = { width: 390, height: 844, touch: true };

/** Marks the site as it is now: a reload of the site loses both marks, a change of page keeps them. */
const mark = (page: FixturePage) =>
	page.raw.evaluate(() => {
		(window as unknown as { __stay?: number }).__stay = 1;
		document.querySelector<HTMLElement>('.t-topbar')!.dataset.stay = '1';
	});
const kept = (page: FixturePage) =>
	page.raw.evaluate(() => ({
		window: (window as unknown as { __stay?: number }).__stay === 1,
		bar: document.querySelector<HTMLElement>('.t-topbar')?.dataset.stay === '1'
	}));
const shows = (page: FixturePage, title: string) => page.raw.waitForFunction((title) => document.querySelector('h1')?.textContent === title, title);
/** The manual changes its address last, once the page is drawn and in its place. */
const opened = (page: FixturePage, path: string) => page.raw.waitForURL((url) => url.searchParams.get('doc') === path);

describe('another page of the manual', () => {
	it('opens from the menu beside the page without reloading the site', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			await mark(page);
			await unfold(page, 'click');
			await page.raw.locator('.menu a', { hasText: 'Typography' }).click();
			await shows(page, 'Typography');
			await opened(page, 'foundations/typography');
			expect(await kept(page)).toEqual({ window: true, bar: true });
			expect(await page.raw.locator('.menu a[aria-current="page"]').textContent()).toBe('Typography');
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens from the navigation of the phone without reloading the site', async () => {
		const page = await openManual('start', PHONE);
		try {
			await mark(page);
			await page.raw.getByRole('button', { name: 'Menú' }).tap();
			await unfold(page, 'tap');
			const link = page.raw.locator('.sheetmenu a', { hasText: 'Typography' });
			await link.waitFor();
			await link.tap();
			await shows(page, 'Typography');
			await opened(page, 'foundations/typography');
			expect(await kept(page)).toEqual({ window: true, bar: true });
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens from a link of the page without reloading the site', async () => {
		const page = await openManual('foundations/ui-neutrals', DESKTOP);
		try {
			await mark(page);
			const link = page.raw.locator('main .see a').first();
			const target = new URL((await link.getAttribute('href'))!, page.raw.url()).searchParams.get('doc');
			await link.click();
			await page.raw.waitForURL((url) => url.searchParams.get('doc') === target);
			await page.raw.waitForFunction(() => document.querySelector('h1')?.textContent !== 'UI neutrals');
			expect(await kept(page)).toEqual({ window: true, bar: true });
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens from the search without reloading the site', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			await mark(page);
			await page.raw.locator('button.t-search').click();
			const search = page.raw.locator('[role="dialog"][aria-label="Buscar"]');
			await search.locator('input[type="search"]').fill('selection');
			await search.locator('a[role="option"]', { hasText: 'Selection' }).first().click();
			await shows(page, 'Selection');
			await opened(page, 'components/selection');
			expect(await kept(page)).toEqual({ window: true, bar: true });
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('another page of the manual that cannot be loaded in place', () => {
	it('is opened by the browser itself, as a link of a page that reloads', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			await mark(page);
			// The first request fails, as a file of a version that is gone; the browser's own load gets it
			let gone = true;
			await page.raw.route('**/pages/foundations/typography.svelte*', (route) => (gone ? ((gone = false), route.abort()) : route.continue()));
			await unfold(page, 'click');
			await page.raw.locator('.menu a', { hasText: 'Typography' }).click();
			await page.raw.waitForURL(/doc=foundations\/typography/);
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect((await kept(page)).window).toBe(false);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('another page of the manual, once it has opened', () => {
	it('starts at its top, even when the page before was scrolled far down', async () => {
		const page = await openManual('foundations/ui-neutrals', DESKTOP);
		try {
			await page.raw.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
			expect(await page.raw.evaluate(() => scrollY)).toBeGreaterThan(0);
			await unfold(page, 'click');
			await page.raw.locator('.menu a', { hasText: 'Typography' }).click();
			await shows(page, 'Typography');
			await page.raw.waitForFunction(() => scrollY === 0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the page of a link whose section is not well written, at its top, with its address', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			await page.raw.evaluate(() => {
				const link = document.createElement('a');
				link.href = '?doc=foundations/radius&theme=light#50%';
				link.textContent = 'Radius';
				link.id = 'loose';
				document.querySelector('main')!.append(link);
			});
			await page.raw.locator('#loose').click();
			await page.raw.waitForURL(/doc=foundations\/radius/);
			await shows(page, 'Radius');
			expect(await page.raw.evaluate(() => scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('closes the navigation of the phone it was chosen in and shows the page', async () => {
		const page = await openManual('start', PHONE);
		try {
			await page.raw.getByRole('button', { name: 'Menú' }).tap();
			await unfold(page, 'tap');
			await page.raw.locator('.sheetmenu a', { hasText: 'Typography' }).tap();
			await shows(page, 'Typography');
			await page.raw.waitForFunction(() => !document.querySelector('.sheetmenu'));
			expect(await page.raw.getByRole('button', { name: 'Menú' }).getAttribute('aria-expanded')).toBe('false');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the tab of the manual', () => {
	it('carries the title of the page that is open, from the first page and after each change', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			expect(await page.raw.title()).toBe('Telar');
			await unfold(page, 'click');
			await page.raw.locator('.menu a', { hasText: 'Typography' }).click();
			await shows(page, 'Typography');
			await page.raw.waitForURL(/doc=foundations\/typography/);
			expect(await page.raw.title()).toBe('Typography · Telar');
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await page.raw.title()).toBe('Typography · Telar');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('back and forward of the browser in the manual', () => {
	it('go to the page before and after without reloading the site, each at the place it was left', async () => {
		const page = await openManual('foundations/typography', DESKTOP);
		try {
			await mark(page);
			await page.raw.evaluate(() => scrollTo(0, 400));
			await page.raw.waitForFunction(() => Math.round(scrollY) === 400);
			await page.raw.locator('.menu button.t-contents-head', { hasText: 'Forma y movimiento' }).click();
			await page.raw.locator('.menu a', { hasText: 'Radius' }).click();
			await page.raw.waitForURL(/doc=foundations\/radius/);
			await page.raw.goBack();
			await shows(page, 'Typography');
			await page.raw.waitForFunction(() => Math.round(scrollY) === 400);
			expect(new URL(page.raw.url()).searchParams.get('doc')).toBe('foundations/typography');
			expect(await page.raw.title()).toBe('Typography · Telar');
			await page.raw.goForward();
			await shows(page, 'Radius');
			await page.raw.waitForFunction(() => scrollY === 0);
			expect(await page.raw.title()).toBe('Radius · Telar');
			expect(await kept(page)).toEqual({ window: true, bar: true });
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('a reload of a page of the manual', () => {
	it('opens the page at the place it was left, as the browser does', async () => {
		const page = await openManual('foundations/typography', DESKTOP);
		try {
			await page.raw.evaluate(() => scrollTo(0, 800));
			await page.raw.waitForFunction(() => Math.round(scrollY) === 800);
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			await page.raw.waitForFunction(() => Math.round(scrollY) === 800, undefined, { timeout: 5000 });
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('back to a page of the manual that cannot be loaded in place', () => {
	it('is loaded by the browser itself, so the address and the page say the same', async () => {
		const page = await openManual('foundations/typography', DESKTOP);
		try {
			await page.raw.locator('.menu button.t-contents-head', { hasText: 'Forma y movimiento' }).click();
			await page.raw.locator('.menu a', { hasText: 'Radius' }).click();
			await page.raw.waitForURL(/doc=foundations\/radius/);
			// A new document, where Typography was never loaded: its file fails once, as one of a version that is gone
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			await mark(page);
			let gone = true;
			await page.raw.route('**/pages/foundations/typography.svelte*', (route) => (gone ? ((gone = false), route.abort()) : route.continue()));
			await page.raw.goBack();
			await page.raw.waitForFunction(() => !(window as unknown as { __stay?: number }).__stay && document.querySelector('h1')?.textContent === 'Typography', undefined, { timeout: 15000 });
			expect(new URL(page.raw.url()).searchParams.get('doc')).toBe('foundations/typography');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the focus when another page of the manual opens', () => {
	it('goes to the start of the new page, its title, without moving the page', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			await unfold(page, 'click');
			await page.raw.locator('.menu a', { hasText: 'Typography' }).click();
			await page.raw.waitForURL(/doc=foundations\/typography/);
			expect(await page.raw.evaluate(() => [document.activeElement?.id, document.activeElement?.textContent, scrollY])).toEqual(['page-title', 'Typography', 0]);
			// Back brings it to the title of the page before, too
			await page.raw.goBack();
			await shows(page, 'Start');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'page-title');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the focus when a link goes to a section of the same page', () => {
	it('stays where the browser leaves it and does not go to the title', async () => {
		const page = await openManual('components/buttons', DESKTOP);
		try {
			// A plain link of the text to a section: the browser goes there itself and says so with `popstate`
			const hash = await page.raw.evaluate(() => {
				const id = document.querySelectorAll('main h2[id]')[1].id;
				const link = document.createElement('a');
				link.href = `#${id}`;
				link.id = 'to-section';
				link.textContent = 'Sección';
				document.querySelector('main')!.prepend(link);
				return `#${id}`;
			});
			await page.raw.locator('#to-section').click();
			await page.raw.waitForFunction((hash) => location.hash === hash, hash);
			await page.quiet();
			expect(await page.raw.evaluate(() => document.activeElement?.id)).not.toBe('page-title');
		} finally {
			await page.close();
		}
	}, 60000);
});

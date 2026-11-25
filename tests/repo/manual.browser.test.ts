import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import pkg from '../../package.json';
import { closeHarness, openManual } from './browser/harness';

const here = fileURLToPath(new URL('.', import.meta.url));

afterAll(closeHarness);

describe('the address of a page of the manual', () => {
	it('opens the page the address names, and the same address opened again arrives at the same page', async () => {
		const page = await openManual('components/selection', { width: 1440, height: 900 });
		try {
			expect(await page.raw.textContent('h1')).toBe('Selection');
			const address = page.raw.url();
			expect(address).toContain('doc=components');
			const other = await page.raw.context().newPage();
			await other.goto(address);
			await other.waitForSelector('html[data-ready="1"]');
			expect(await other.textContent('h1')).toBe('Selection');
			expect(other.url()).toBe(address);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the start page when the address names no page, and says so when the page does not exist', async () => {
		const start = await openManual('', { width: 1440, height: 900 });
		try {
			expect(await start.raw.textContent('h1')).toBe('Start');
		} finally {
			await start.close();
		}
		const missing = await openManual('components/nothing', { width: 1440, height: 900 });
		try {
			expect(await missing.raw.textContent('main')).toContain('No hay una página llamada components/nothing');
			expect(await missing.raw.getAttribute('main a[href^="?doc=start"]', 'href')).toContain('doc=start');
		} finally {
			await missing.close();
		}
	}, 60000);

	it('leaves the addresses of the pieces, the scenarios and the fixtures as they were', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			const old = await page.raw.context().newPage();
			await old.goto(page.raw.url().replace(/\?.*/, '?piece=Switch&theme=light'));
			await old.waitForSelector('html[data-ready="1"]');
			expect(await old.textContent('h1')).toBe('Switch');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the top bar and the menu of the manual on a desktop', () => {
	it('shows the brand with its version, the search, the theme and GitHub, 64 high', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			const bar = page.raw.locator('header.t-topbar');
			expect(await bar.count()).toBe(1);
			expect((await bar.boundingBox())!.height).toBe(64);
			expect(await bar.locator('a.t-topbar-brand').textContent()).toMatch(/^Telar/);
			expect(await bar.locator('a.t-topbar-brand .t-badge').textContent()).toBe(`v${pkg.version}`);
			const search = bar.locator('button.t-search');
			expect(await search.textContent()).toContain('Buscar');
			// The shortcut is not wired yet, so its hint is not drawn
			expect(await search.locator('kbd').count()).toBe(0);
			expect((await search.boundingBox())!.width).toBe(280);
			expect(await bar.locator('button.t-iconbtn[aria-label="Usar tema oscuro"]').count()).toBe(1);
			expect(await bar.locator('a.t-iconbtn[aria-label="Repositorio en GitHub"]').getAttribute('href')).toBe('https://github.com/deducoder/telar');
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows the side menu with the foundations and the components, every page a real link', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			const menu = page.raw.locator('nav.t-sidenav[aria-label="Documentación"]');
			expect(await menu.isVisible()).toBe(true);
			expect(await menu.locator('.t-sidenav-group').allTextContents()).toEqual(['Primeros pasos', 'Foundations', 'Components']);
			const hrefs = await menu.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
			expect(hrefs.length).toBeGreaterThan(20);
			expect(hrefs[0]).toMatch(/^\?doc=start&theme=light$/);
			expect(hrefs).toContain('?doc=components/selection&theme=light');
			expect(hrefs).toContain('?doc=foundations/color-roles&theme=light');
			expect((await menu.boundingBox())!.width).toBe(272);
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the bar and the menu in the dark mode when the address asks for it', async () => {
		const page = await openManual('start', { width: 1440, height: 900, theme: 'dark' });
		try {
			expect(await page.raw.locator('button.t-iconbtn[aria-label="Usar tema claro"]').count()).toBe(1);
			expect(await page.raw.locator('.telar').getAttribute('data-theme')).toBe('dark');
			expect(await page.raw.locator('nav.t-sidenav a').first().getAttribute('href')).toBe('?doc=start&theme=dark');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the compact bar and the menu as a sheet, under 720', () => {
	it('shows the bar of 56 with the menu first and the search as an icon, with no side menu, on a phone', async () => {
		const page = await openManual('start', { width: 390, height: 844, touch: true });
		try {
			const bar = page.raw.locator('header.t-topbar.t-topbar--compact');
			expect((await bar.boundingBox())!.height).toBe(56);
			const controls = await bar.locator('> *').evaluateAll((all) => all.map((one) => (one.classList.contains('t-topbar-brand') ? 'brand' : one.getAttribute('aria-label'))));
			expect(controls).toEqual(['Menú', 'brand', 'Buscar', 'Usar tema oscuro', 'Repositorio en GitHub']);
			expect(await bar.locator('.t-search').count()).toBe(0);
			expect(await bar.locator('.t-iconbtn--plain').count()).toBe(4);
			expect(await page.raw.locator('nav.t-sidenav').count()).toBe(0);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			expect(await page.raw.locator('h1').isVisible()).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the menu as a sheet with a tap and closes it with its cross', async () => {
		const page = await openManual('components/selection', { width: 390, height: 844, touch: true });
		try {
			await page.raw.locator('button[aria-label="Menú"]').tap();
			const sheet = page.raw.locator('.t-sheet');
			await sheet.waitFor();
			const menu = sheet.locator('nav.t-sidenav[aria-label="Documentación"]');
			expect(await menu.locator('a').count()).toBeGreaterThan(20);
			expect(await menu.locator('.t-sidenav-group').allTextContents()).toEqual(['Primeros pasos', 'Foundations', 'Components']);
			await sheet.locator('button[aria-label="Cerrar"]').tap();
			await sheet.waitFor({ state: 'detached' });
			expect(await page.raw.locator('nav.t-sidenav').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('goes to the page a tap on the sheet chooses', async () => {
		const page = await openManual('start', { width: 390, height: 844, touch: true });
		try {
			await page.raw.locator('button[aria-label="Menú"]').tap();
			await page.raw.locator('.t-sheet nav a', { hasText: 'Radius' }).tap();
			await page.raw.waitForURL(/doc=foundations\/radius/);
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await page.raw.textContent('h1')).toBe('Radius');
			expect(await page.raw.locator('.t-sheet').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('turns compact at 719 and wide at 720', async () => {
		for (const [width, compact] of [[719, true], [720, false]] as const) {
			const page = await openManual('start', { width, height: 800 });
			try {
				expect(await page.raw.locator('.t-topbar--compact').count(), `${width}`).toBe(compact ? 1 : 0);
				expect(await page.raw.locator('nav.t-sidenav').count(), `${width}`).toBe(compact ? 0 : 1);
				expect((await page.raw.locator('header.t-topbar').boundingBox())!.height, `${width}`).toBe(compact ? 56 : 64);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${width}`).toBe(true);
			} finally {
				await page.close();
			}
		}
	}, 60000);
});

describe('the page that is open, marked in the menu', () => {
	it('marks only the current page with aria-current and the tint of the accent, and none when the page does not exist', async () => {
		const page = await openManual('components/selection', { width: 1440, height: 900 });
		try {
			const current = page.raw.locator('nav.t-sidenav a[aria-current="page"]');
			expect(await current.allTextContents()).toEqual(['Selection']);
			expect(await current.getAttribute('href')).toBe('?doc=components/selection&theme=light');
			const [tint, plain] = await page.raw.evaluate(() => {
				const back = (el: Element | null) => getComputedStyle(el!).backgroundColor;
				return [back(document.querySelector('nav.t-sidenav a[aria-current]')), back(document.querySelector('nav.t-sidenav a:not([aria-current])'))];
			});
			expect(tint).not.toBe(plain);
			const missing = await page.raw.context().newPage();
			await missing.goto(`${page.raw.url().replace(/\?.*/, '')}?doc=components/nothing`);
			await missing.waitForSelector('html[data-ready="1"]');
			expect(await missing.locator('nav.t-sidenav a[aria-current]').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the page a click on the menu chooses and marks it there, keeping the theme', async () => {
		const page = await openManual('start', { width: 1440, height: 900, theme: 'dark' });
		try {
			await page.raw.locator('nav.t-sidenav a', { hasText: 'Space' }).click();
			await page.raw.waitForURL(/doc=foundations\/space/);
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await page.raw.textContent('h1')).toBe('Space');
			expect(await page.raw.locator('nav.t-sidenav a[aria-current="page"]').allTextContents()).toEqual(['Space']);
			expect(await page.raw.locator('.telar').getAttribute('data-theme')).toBe('dark');
		} finally {
			await page.close();
		}
	}, 60000);

	it('marks the current page in the sheet of a phone too', async () => {
		const page = await openManual('foundations/motion', { width: 390, height: 844, touch: true });
		try {
			await page.raw.locator('button[aria-label="Menú"]').tap();
			expect(await page.raw.locator('.t-sheet nav a[aria-current="page"]').allTextContents()).toEqual(['Motion']);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the manual on every width, in both themes, made only of Telar pieces', () => {
	const pieces: string[] = JSON.parse(readFileSync(join(here, '..', '..', 'styles', 'pieces.json'), 'utf8'));

	it('uses only classes of Telar, fits the width and draws its colors from the theme', async () => {
		for (const theme of ['light', 'dark'] as const) {
			for (const [width, touch] of [[390, true], [719, false], [720, false], [1440, false]] as const) {
				const page = await openManual('components/selection', { width, height: 844, theme, touch });
				const label = `${theme} ${width}`;
				try {
					const used = await page.raw.evaluate(() => [...new Set([...document.querySelectorAll('#app [class]')].flatMap((el) => [...el.classList]).filter((name) => name.startsWith('t-')))]);
					for (const name of used) expect(pieces, `${label} ${name}`).toContain(name);
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), label).toBe(true);
					const [bar, page_] = await page.raw.evaluate(() => [getComputedStyle(document.querySelector('.t-topbar')!).backgroundColor, getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--surface').trim()]);
					expect(bar, label).not.toBe('rgba(0, 0, 0, 0)');
					expect(page_, label).not.toBe('');
				} finally {
					await page.close();
				}
			}
		}
	}, 120000);

	it('opens the menu sheet in the dark mode on a phone with the same pages as the side menu', async () => {
		const wide = await openManual('start', { width: 1440, height: 900, theme: 'dark' });
		const phone = await openManual('start', { width: 390, height: 844, theme: 'dark', touch: true });
		try {
			const side = await wide.raw.locator('nav.t-sidenav a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
			await phone.raw.locator('button[aria-label="Menú"]').tap();
			const sheet = await phone.raw.locator('.t-sheet nav a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
			expect(sheet).toEqual(side);
			expect(await phone.raw.locator('.telar').getAttribute('data-theme')).toBe('dark');
		} finally {
			await wide.close();
			await phone.close();
		}
	}, 60000);
});

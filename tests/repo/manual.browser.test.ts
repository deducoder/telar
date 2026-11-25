import { afterAll, describe, expect, it } from 'vitest';
import pkg from '../../package.json';
import { closeHarness, openManual } from './browser/harness';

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
			expect(await search.locator('kbd').textContent()).toBe('⌘K');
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

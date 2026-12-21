import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';
import { afterAll, describe, expect, it } from 'vitest';
import pkg from '../../package.json';
import { closeHarness, onSystem, openManual } from '../browser/harness';
import { icons } from './icons';

const here = fileURLToPath(new URL('.', import.meta.url));
const familiesOf = {
	Foundations: ['Color', 'Tipografía', 'Forma y movimiento', 'Pantallas y accesibilidad', 'Contrato'],
	Components: ['Acciones y entrada', 'Contenido', 'Avisos', 'Superficies', 'Navegación', 'Estructura']
};

afterAll(closeHarness);

// What a sheet plays when it opens or moves has ended
const settle = (raw: Page) => raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));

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
			// Telar presents itself by the logic of a loom and what it wants to feel like
			const told = (await start.raw.textContent('main'))!;
			expect(await start.raw.textContent('main .lead')).toBe('Telar es un sistema de diseño hecho en Chiapas, pensado para que usar una app se sienta tan sencillo como abrir un cuaderno que ya conoces.');
			for (const paragraph of ['Un telar empieza con hilos tensos que no se mueven: la urdimbre. En la tela terminada casi no se ven, pero sostienen todo lo que se teje encima.', 'Telar hace ese trabajo en nuestras pantallas. Pone debajo los mismos colores, las mismas letras y las mismas piezas, siempre en su lugar, para que cada app teja encima lo suyo sin empezar de cero.', 'Así, quien abre una pantalla por primera vez ya sabe dónde mirar y qué tocar. Esa es la idea: que se sienta tranquilo, ordenado y de confianza, también para quien casi no usa el teléfono. Por eso Telar prefiere lo que la gente ya conoce a lo que sorprende, y lo claro al adorno.']) expect(told).toContain(paragraph);
			expect(told).not.toMatch(/San Cristóbal|comunidades/);
		} finally {
			await start.close();
		}
		const missing = await openManual('components/nothing', { width: 1440, height: 900 });
		try {
			expect(await missing.raw.textContent('main')).toContain('No hay una página llamada components/nothing');
			expect(await missing.raw.getAttribute('main a[href^="?doc=start"]', 'href')).toBe('?doc=start&theme=light');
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
		const page = await openManual('start', { width: 1440, height: 900, prepare: onSystem('MacIntel') });
		try {
			const bar = page.raw.locator('header.t-topbar');
			expect(await bar.count()).toBe(1);
			expect((await bar.boundingBox())!.height).toBe(64);
			expect(await bar.locator('a.t-topbar-brand').textContent()).toMatch(/^Telar/);
			expect(await bar.locator('a.t-topbar-brand .t-badge').textContent()).toBe(`v${pkg.version}`);
			const search = bar.locator('button.t-search');
			expect(await search.textContent()).toContain('Buscar');
			// The shortcut hint of the canvas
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
			const menu = page.raw.locator('nav.t-contents[aria-label="Documentación"]');
			expect(await menu.isVisible()).toBe(true);
			expect(await menu.locator('.t-contents-group').allTextContents()).toEqual([...familiesOf.Foundations, ...familiesOf.Components]);
			const hrefs = await menu.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
			expect(hrefs.length).toBeGreaterThan(20);
			expect(hrefs[0]).toMatch(/^\?doc=start&theme=light$/);
			expect(hrefs).toContain('?doc=components/selection&theme=light');
			expect(hrefs).toContain('?doc=foundations/color-roles&theme=light');
			// The column the list scrolls in, the box of the menu has none
			expect((await menu.locator('xpath=..').boundingBox())!.width).toBe(272);
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the bar and the menu in the dark mode when the address asks for it', async () => {
		const page = await openManual('start', { width: 1440, height: 900, theme: 'dark' });
		try {
			expect(await page.raw.locator('button.t-iconbtn[aria-label="Usar tema claro"]').count()).toBe(1);
			expect(await page.raw.locator('.telar').getAttribute('data-theme')).toBe('dark');
			expect(await page.raw.locator('nav.t-contents a').first().getAttribute('href')).toBe('?doc=start&theme=dark');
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
			expect(await page.raw.locator('nav.t-contents').count()).toBe(0);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			expect(await page.raw.locator('h1').isVisible()).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the menu as a sheet at half height named Telar with a tap, the open page marked and in view, and closes it with its cross', async () => {
		for (const [path, title] of [
			['components/selection', 'Selection'],
			['foundations/brand-palette', 'Brand palette'],
			['components/on-this-page', 'On this page']
		] as const) {
			const page = await openManual(path, { width: 390, height: 844, touch: true });
			try {
				// A page can show lists of contents of its own: the menu is the one the sheet adds
				const lists = await page.raw.locator('nav.t-contents').count();
				await page.raw.locator('button[aria-label="Menú"]').tap();
				const sheet = page.raw.locator('.t-sheet');
				await sheet.waitFor();
				await settle(page.raw);
				// A sheet at half height (not `t-sheet--full`: its top a third down the screen), named Telar, with its cross
				expect(await sheet.evaluate((node) => [node.classList.contains('t-sheet--full'), Math.round(node.getBoundingClientRect().top) === Math.round(innerHeight / 3), node.getAttribute('aria-label'), node.querySelector('h4')?.textContent]), path).toEqual([false, true, 'Telar', 'Telar']);
				const menu = sheet.locator('nav.t-contents[aria-label="Documentación"]');
				expect(await menu.locator('a').count(), path).toBeGreaterThan(20);
				expect(await menu.locator('.t-contents-group').allTextContents(), path).toEqual([...familiesOf.Foundations, ...familiesOf.Components]);
				expect(await menu.locator('a[aria-current="page"]').allTextContents(), path).toEqual([title]);
				// The open page is in the part of the sheet the screen shows, between the top of the sheet and the bottom of the screen
				const [sheetTop, box, screen] = await sheet.evaluate((node) => {
					const current = node.querySelector('a[aria-current="page"]')!.getBoundingClientRect();
					return [node.getBoundingClientRect().top, { top: current.top, bottom: current.bottom }, innerHeight];
				});
				expect(box.top, path).toBeGreaterThanOrEqual(sheetTop);
				expect(box.bottom, path).toBeLessThanOrEqual(screen);
				await sheet.locator('button[aria-label="Cerrar"]').tap();
				await sheet.waitFor({ state: 'detached' });
				expect(await page.raw.locator('nav.t-contents').count(), path).toBe(lists);
			} finally {
				await page.close();
			}
		}
	}, 120000);

	it('grows the sheet of the menu to full when its head is dragged up, and closes it when it is dragged down from half', async () => {
		const page = await openManual('components/selection', { width: 390, height: 844, touch: true });
		try {
			const top = () => page.raw.evaluate(() => Math.round(document.querySelector('.t-sheet')!.getBoundingClientRect().top));
			const head = async () => {
				const box = (await page.raw.locator('.t-sheet-head h4').boundingBox())!;
				return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
			};
			const drag = async (by: number) => {
				const from = await head();
				const finger = await page.finger();
				await finger.down(from);
				for (const step of [0.25, 0.5, 0.75, 1]) await finger.move({ x: from.x, y: from.y + by * step });
				await finger.up();
				await settle(page.raw);
			};
			await page.raw.locator('button[aria-label="Menú"]').tap();
			await page.raw.locator('.t-sheet').waitFor();
			await settle(page.raw);
			await drag(-300);
			expect(await top()).toBe(24);
			await page.raw.locator('.t-sheet button[aria-label="Cerrar"]').tap();
			await page.raw.locator('.t-sheet').waitFor({ state: 'detached' });
			await page.raw.locator('button[aria-label="Menú"]').tap();
			await page.raw.locator('.t-sheet').waitFor();
			await settle(page.raw);
			expect(await top()).toBe(await page.raw.evaluate(() => Math.round(innerHeight / 3)));
			await drag(300);
			await page.raw.locator('.t-sheet').waitFor({ state: 'detached' });
			expect(await page.raw.locator('nav.t-contents').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps the sticky heads of the menu clear while it scrolls at half height: nothing shows above them', async () => {
		const page = await openManual('start', { width: 390, height: 844, touch: true });
		try {
			await page.raw.locator('button[aria-label="Menú"]').tap();
			await page.raw.locator('.t-sheet').waitFor();
			await settle(page.raw);
			const seen = await page.raw.evaluate(async () => {
				const sheet = document.querySelector<HTMLElement>('.t-sheet')!;
				const body = sheet.querySelector<HTMLElement>('.body')!;
				const head = [...sheet.querySelectorAll<HTMLElement>('.t-contents-head')].find((one) => one.textContent!.includes('Foundations'))!;
				const natural = head.getBoundingClientRect().top - body.getBoundingClientRect().top;
				body.scrollTop = natural + 200;
				await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
				return { top: sheet.getBoundingClientRect().top, scrolled: body.scrollTop, gap: head.getBoundingClientRect().top - body.getBoundingClientRect().top };
			});
			// At half height, on a whole pixel
			expect(seen.top).toBe(Math.round(844 / 3));
			expect(seen.scrolled).toBeGreaterThan(200);
			// The head of Foundations stuck to the very top of the body that scrolls
			expect(seen.gap).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('closes the sheet and opens at its top the page a tap on the sheet chooses, also from far down a page', async () => {
		const page = await openManual('foundations/motion', { width: 390, height: 844, touch: true });
		try {
			await page.scrollTo(1500);
			await page.raw.locator('button[aria-label="Menú"]').tap();
			await page.raw.locator('.t-sheet nav a', { hasText: 'Radius' }).tap();
			await page.raw.waitForURL(/doc=foundations\/radius/);
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await page.raw.textContent('h1')).toBe('Radius');
			// The page changes in place, so the sheet leaves with its own motion instead of vanishing with a reload
			await page.raw.locator('.t-sheet').waitFor({ state: 'detached' });
			expect(await page.raw.evaluate(() => [Math.round(window.scrollY), document.body.style.position])).toEqual([0, '']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('turns compact at 719 and wide at 720', async () => {
		for (const [width, compact] of [[719, true], [720, false]] as const) {
			const page = await openManual('start', { width, height: 800 });
			try {
				expect(await page.raw.locator('.t-topbar--compact').count(), `${width}`).toBe(compact ? 1 : 0);
				expect(await page.raw.locator('nav.t-contents').count(), `${width}`).toBe(compact ? 0 : 1);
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
			const current = page.raw.locator('nav.t-contents a[aria-current="page"]');
			expect(await current.allTextContents()).toEqual(['Selection']);
			expect(await current.getAttribute('href')).toBe('?doc=components/selection&theme=light');
			const [tint, plain] = await page.raw.evaluate(() => {
				const back = (el: Element | null) => getComputedStyle(el!).backgroundColor;
				return [back(document.querySelector('nav.t-contents a[aria-current]')), back(document.querySelector('nav.t-contents a:not([aria-current])'))];
			});
			expect(tint).not.toBe(plain);
			const missing = await page.raw.context().newPage();
			await missing.goto(`${page.raw.url().replace(/\?.*/, '')}?doc=components/nothing`);
			await missing.waitForSelector('html[data-ready="1"]');
			expect(await missing.locator('nav.t-contents a[aria-current]').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the page a click on the menu chooses and marks it there, keeping the theme', async () => {
		const page = await openManual('start', { width: 1440, height: 900, theme: 'dark' });
		try {
			await page.raw.locator('nav.t-contents a', { hasText: 'Space' }).click();
			await page.raw.waitForURL(/doc=foundations\/space/);
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await page.raw.textContent('h1')).toBe('Space');
			expect(await page.raw.locator('nav.t-contents a[aria-current="page"]').allTextContents()).toEqual(['Space']);
			expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe('dark');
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
	const pieces: string[] = Object.keys(JSON.parse(readFileSync(join(here, '..', '..', 'styles', 'pieces.json'), 'utf8')));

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
			const side = await wide.raw.locator('nav.t-contents a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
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

describe('the theme of the manual', () => {
	const open = (options: Parameters<typeof openManual>[1] = {}) => openManual('start', { width: 1440, height: 900, askTheme: false, ...options });
	// What the page looks like, whether it says `data-theme` or leaves the mode to the system: its surface against a probe of each mode
	const mode = (page: { raw: Page }) =>
		page.raw.evaluate(() => {
			const surface = (mode?: string) => {
				const probe = document.createElement('div');
				probe.className = 'telar';
				if (mode) probe.dataset.theme = mode;
				document.body.append(probe);
				const value = getComputedStyle(probe).getPropertyValue('--surface');
				probe.remove();
				return value;
			};
			const own = getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--surface');
			return own === surface('dark') ? 'dark' : own === surface('light') ? 'light' : 'unknown';
		});
	const button = (page: Awaited<ReturnType<typeof open>>, mode: 'light' | 'dark') =>
		page.raw.locator(`button.t-iconbtn[aria-label="${mode === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'}"]`);
	// The change of mode is a view transition: the mode is applied on the next frame, so a click is followed by waiting for the button of the new mode
	const choose = async (page: Awaited<ReturnType<typeof open>>, to: 'light' | 'dark') => {
		await page.raw.click(`button[aria-label="${to === 'dark' ? 'Usar tema oscuro' : 'Usar tema claro'}"]`);
		await button(page, to).waitFor();
	};
	const saved = (page: Awaited<ReturnType<typeof open>>) => page.raw.evaluate(() => localStorage.getItem('telar-playground-theme'));
	const reload = async (page: Awaited<ReturnType<typeof open>>) => {
		await page.raw.reload();
		await page.raw.waitForSelector('html[data-ready="1"]');
	};

	it('follows the system on a first visit, light or dark, and saves nothing', async () => {
		for (const system of ['light', 'dark'] as const) {
			const page = await open({ theme: system });
			try {
				expect(await mode(page), system).toBe(system);
				expect(await button(page, system).count()).toBe(1);
				expect(await saved(page)).toBeNull();
				// The links do not carry a mode: the next page follows the system the same way
				expect(await page.raw.locator('nav.t-contents a').first().getAttribute('href')).toBe('?doc=start');
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it('changes the whole manual with a real click and shows the icon of the other mode', async () => {
		const page = await open({ theme: 'light' });
		try {
			const surface = () => page.raw.evaluate(() => getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--surface').trim());
			const light = await surface();
			expect(await page.raw.locator('button[aria-label="Usar tema oscuro"] path').getAttribute('d')).toBe(icons.moon);
			await choose(page, 'dark');
			expect(await mode(page)).toBe('dark');
			expect(await surface()).not.toBe(light);
			expect(await page.raw.locator('button[aria-label="Usar tema claro"] path').getAttribute('d')).toBe(icons.sun);
			expect(await page.raw.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe('rgb(255, 255, 255)');
			await choose(page, 'light');
			expect(await mode(page)).toBe('light');
			expect(await page.raw.locator('button[aria-label="Usar tema oscuro"] path').getAttribute('d')).toBe(icons.moon);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens with the mode the person chose when they come back, over the system, after a reload and in another page of the same device', async () => {
		const page = await open({ theme: 'light' });
		try {
			await choose(page, 'dark');
			expect(await saved(page)).toBe('dark');
			await reload(page);
			expect(await mode(page)).toBe('dark');
			expect(await button(page, 'dark').count()).toBe(1);
			const other = await page.raw.context().newPage();
			await other.goto(page.raw.url().replace(/\?.*/, '?doc=components/selection'));
			await other.waitForSelector('html[data-ready="1"]');
			expect(await mode({ raw: other })).toBe('dark');
			expect(await other.locator('nav.t-contents a').first().getAttribute('href')).toBe('?doc=start');
		} finally {
			await page.close();
		}
	}, 60000);

	it('does not carry the choice to another device: a new context is a first visit that follows its system', async () => {
		const page = await open({ theme: 'light' });
		try {
			await choose(page, 'dark');
			const fresh = await page.raw.context().browser()!.newContext({ colorScheme: 'light', viewport: { width: 1440, height: 900 } });
			try {
				const first = await fresh.newPage();
				await first.goto(page.raw.url());
				await first.waitForSelector('html[data-ready="1"]');
				expect(await mode({ raw: first })).toBe('light');
			} finally {
				await fresh.close();
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps following the system while nothing is chosen, and stops once the person chooses', async () => {
		const page = await open({ theme: 'light' });
		try {
			await page.raw.emulateMedia({ colorScheme: 'dark' });
			expect(await mode(page)).toBe('dark');
			await choose(page, 'light');
			expect(await mode(page)).toBe('light');
			await page.raw.emulateMedia({ colorScheme: 'light' });
			await page.raw.emulateMedia({ colorScheme: 'dark' });
			expect(await mode(page)).toBe('light');
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets a ?theme= of the address decide that view only: it is never saved and does not overwrite the choice', async () => {
		const page = await open({ theme: 'light' });
		try {
			await choose(page, 'dark');
			expect(await saved(page)).toBe('dark');
			// A shared address asks for light on a device that chose dark
			await page.raw.goto(page.raw.url().replace(/\?.*/, '?doc=start&theme=light'));
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await mode(page)).toBe('light');
			expect(await saved(page)).toBe('dark');
			// The links keep the view, so reading the manual goes on in the mode the address asked for
			expect(await page.raw.locator('nav.t-contents a').first().getAttribute('href')).toBe('?doc=start&theme=light');
			await page.raw.locator('nav.t-contents button.t-contents-head', { hasText: 'Components' }).click();
			await page.raw.click('nav.t-contents a[href^="?doc=components/selection"]');
			await page.raw.waitForURL(/components\/selection&theme=light/);
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await mode(page)).toBe('light');
			expect(await saved(page)).toBe('dark');
			// Without the address, the device goes back to its choice
			await page.raw.goto(page.raw.url().replace(/\?.*/, '?doc=start'));
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await mode(page)).toBe('dark');
		} finally {
			await page.close();
		}
	}, 60000);

	it('turns the button of a view into a choice: it is saved, survives a reload and the links stop carrying the mode', async () => {
		// The bug: ?doc=start&theme=light, press the button (dark), reload, and it came back light with the choice overwritten
		const page = await open({ theme: 'light', askTheme: true });
		try {
			expect(await saved(page)).toBeNull();
			await choose(page, 'dark');
			expect(await mode(page)).toBe('dark');
			expect(await saved(page)).toBe('dark');
			expect(await page.raw.locator('nav.t-contents a').first().getAttribute('href')).toBe('?doc=start');
			await reload(page);
			expect(await mode(page)).toBe('dark');
			expect(await saved(page)).toBe('dark');
		} finally {
			await page.close();
		}
	}, 60000);

	it('does not pin the system of a first visit by following a link: the dark of the system is not saved', async () => {
		const page = await open({ theme: 'dark' });
		try {
			await page.raw.locator('nav.t-contents button.t-contents-head', { hasText: 'Components' }).click();
			await page.raw.click('nav.t-contents a[href^="?doc=components/selection"]');
			await page.raw.waitForURL(/components\/selection/);
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await saved(page)).toBeNull();
			await page.raw.emulateMedia({ colorScheme: 'light' });
			expect(await mode(page)).toBe('light');
		} finally {
			await page.close();
		}
	}, 60000);
});

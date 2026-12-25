import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, onSystem, openManual, behaviorThemes } from '../browser/harness';

afterAll(closeHarness);

const themes = behaviorThemes;

describe('the search of the manual on a desktop', () => {
	for (const theme of themes) {
		it(`opens with the button, finds a page by part of its name and opens it (${theme})`, async () => {
			const page = await openManual('start', { width: 1440, height: 900, theme });
			try {
				await page.raw.locator('button.t-search').click();
				const search = page.raw.locator('[role="dialog"][aria-label="Buscar"]');
				await search.waitFor();
				const input = search.locator('input[type="search"]');
				expect(await input.evaluate((el) => el === document.activeElement)).toBe(true);
				expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe(theme);
				await input.fill('SÉLECT');
				const rows = search.locator('a[role="option"]');
				await rows.first().waitFor();
				const first = rows.filter({ hasText: 'Selection' }).first();
				expect(await first.locator('small').textContent()).toBe('Components');
				// The palette of the system, the one a product gets, and not one of the manual
				expect(await search.getAttribute('class')).toBe('t-palette');
				expect(await page.raw.locator('.t-sheet, .t-dialog').count()).toBe(0);
				expect(await first.getAttribute('href')).toBe(`?doc=components/selection&theme=${theme}`);
				expect((await search.boundingBox())!.width).toBeLessThanOrEqual(560);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				await first.click();
				await page.raw.waitForURL(/doc=components\/selection/);
				await page.raw.waitForSelector('html[data-ready="1"]');
				expect(await page.raw.textContent('h1')).toBe('Selection');
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('finds a piece by its name and shows the page where it is drawn', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			await page.raw.locator('button.t-search').click();
			const search = page.raw.locator('[role="dialog"][aria-label="Buscar"]');
			await search.locator('input').fill('optiongroup');
			const rows = search.locator('a[role="option"]');
			expect(await rows.count()).toBe(1);
			expect(await rows.first().locator('small').textContent()).toBe('Components · Selection');
			expect(await rows.first().getAttribute('href')).toContain('?doc=components/selection');
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens with Ctrl+K and with Cmd+K, closes with Escape and gives the focus back to where it was', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			const search = page.raw.locator('[role="dialog"][aria-label="Buscar"]');
			await page.raw.locator('button.t-search').focus();
			await page.raw.keyboard.press('Control+k');
			await search.waitFor();
			await page.raw.keyboard.press('Escape');
			await search.waitFor({ state: 'detached' });
			await page.raw.keyboard.press('Meta+k');
			await search.waitFor();
			await page.raw.keyboard.press('Escape');
			await search.waitFor({ state: 'detached' });
			expect(await page.raw.evaluate(() => document.activeElement?.classList.contains('t-search'))).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('moves the active result with the arrows and opens it with Enter, without leaving the field', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			await page.raw.locator('button.t-search').click();
			const search = page.raw.locator('[role="dialog"][aria-label="Buscar"]');
			const input = search.locator('input');
			await input.fill('c');
			const rows = search.locator('[role="option"]');
			const total = await rows.count();
			expect(total).toBeGreaterThan(2);
			const active = () => rows.evaluateAll((all) => all.findIndex((one) => one.getAttribute('aria-selected') === 'true'));
			expect(await active()).toBe(0);
			await input.press('ArrowDown');
			await input.press('ArrowDown');
			expect(await active()).toBe(2);
			expect(await input.getAttribute('aria-activedescendant')).toBe(await rows.nth(2).getAttribute('id'));
			await input.press('ArrowUp');
			expect(await active()).toBe(1);
			await input.press('ArrowUp');
			await input.press('ArrowUp');
			expect(await active()).toBe(total - 1);
			await input.press('ArrowDown');
			expect(await active()).toBe(0);
			const target = (await rows.nth(1).getAttribute('href'))!;
			await input.press('ArrowDown');
			await input.press('Enter');
			await page.raw.waitForURL((url) => url.search.includes(target.replace(/^\?/, '').split('&')[0]));
		} finally {
			await page.close();
		}
	}, 60000);

	it('says "Sin resultados para" and what was written, keeps the search open and finds again when corrected', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			await page.raw.locator('button.t-search').click();
			const search = page.raw.locator('[role="dialog"][aria-label="Buscar"]');
			const input = search.locator('input');
			await input.fill('zzzq');
			const empty = search.locator('.t-empty');
			await empty.waitFor();
			expect(await empty.locator('h4').textContent()).toBe('Sin resultados para «zzzq»');
			expect(await search.locator('[role="option"]').count()).toBe(0);
			expect(await input.evaluate((el) => el === document.activeElement)).toBe(true);
			await input.fill('buttons');
			expect(await empty.count()).toBe(0);
			expect(await search.locator('a[role="option"]').count()).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the search of the manual on a phone', () => {
	for (const theme of themes) {
		it(`floats at the top with the icon, finds, shows the empty state and opens a page (${theme})`, async () => {
			const page = await openManual('start', { width: 390, height: 844, touch: true, theme });
			try {
				expect(await page.raw.locator('button.t-search').count()).toBe(0);
				await page.raw.locator('header button[aria-label="Buscar"]').tap();
				const sheet = page.raw.locator('.t-palette[aria-label="Buscar"]');
				await sheet.waitFor();
				expect(await page.raw.locator('.t-sheet').count()).toBe(0);
				const input = sheet.locator('input[type="search"]');
				await input.fill('zzzq');
				expect(await sheet.locator('.t-empty h4').textContent()).toBe('Sin resultados para «zzzq»');
				await input.fill('feedb');
				const row = sheet.locator('a[role="option"]', { hasText: 'Feedback' }).first();
				expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				await row.tap();
				await page.raw.waitForURL(/doc=components\/feedback/);
				await page.raw.waitForSelector('html[data-ready="1"]');
				expect(await page.raw.textContent('h1')).toBe('Feedback');
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('focuses its field with the palette where it ends, so Safari has nowhere to scroll, and leaves the page where it was', async () => {
		const page = await openManual('foundations/brand-palette', { width: 390, height: 844, touch: true });
		try {
			await page.raw.evaluate(() => {
				scrollTo(0, 300);
				const focus = HTMLElement.prototype.focus;
				HTMLElement.prototype.focus = function (options) {
					if (this.matches('input[type="search"]')) {
						const box = this.getBoundingClientRect();
						(window as unknown as { __focused: unknown }).__focused = { onScreen: box.top >= 0 && box.bottom <= innerHeight, preventScroll: options?.preventScroll === true };
					}
					focus.call(this, options);
				};
			});
			// The bar is fixed, so the button of the search is on the screen with the page scrolled
			await page.raw.locator('header button[aria-label="Buscar"]').tap();
			await page.raw.waitForFunction(() => document.activeElement?.matches('input[type="search"]'));
			expect(await page.raw.evaluate(() => (window as unknown as { __focused: unknown }).__focused)).toEqual({ onScreen: true, preventScroll: true });
			await page.raw.locator('.t-palette button[aria-label="Cerrar"]').tap();
			await page.raw.locator('.t-palette').waitFor({ state: 'detached' });
			expect(await page.raw.evaluate(() => scrollY)).toBe(300);
		} finally {
			await page.close();
		}
	}, 60000);

	it('closes with its cross and answers to the keys of a keyboard too', async () => {
		const page = await openManual('start', { width: 390, height: 844, touch: true });
		try {
			const palette = page.raw.locator('.t-palette');
			await page.raw.keyboard.press('Control+k');
			await palette.waitFor();
			await palette.locator('button[aria-label="Cerrar"]').tap();
			await palette.waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the families of the manual in its search', () => {
	it('finds the pages of a family by its name', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			await page.raw.locator('button.t-search').click();
			const palette = page.raw.locator('.t-palette');
			await palette.locator('input').fill('superficies');
			await palette.locator('[role="option"]').first().waitFor();
			expect(await palette.locator('[role="option"] b').allTextContents()).toEqual(['Cards', 'Menus', 'Dialog', 'Sheets', 'Side panel', 'Detail sheet', 'Disclosure', 'Command palette']);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('what the search of the manual offers before anything is written', () => {
	const group = (palette: import('playwright').Locator, name: string) => palette.locator(`[role="group"][aria-label="${name}"] [role="option"]`);

	it('offers to change the theme and to open GitHub, and shortcuts to Typography, Inputs and Sheets', async () => {
		const page = await openManual('start', { width: 1440, height: 900, theme: 'light', askTheme: false });
		try {
			await page.raw.locator('button.t-search').click();
			const palette = page.raw.locator('.t-palette');
			await palette.waitFor();
			expect(await group(palette, 'Acciones').locator('b').allTextContents()).toEqual(['Cambiar tema', 'Copiar instalación', 'Abrir GitHub']);
			expect(await group(palette, 'Ir a').locator('b').allTextContents()).toEqual(['Typography', 'Inputs', 'Sheets']);
			expect(await group(palette, 'Ir a').first().getAttribute('href')).toBe('?doc=foundations/typography');
			expect(await group(palette, 'Acciones').filter({ hasText: 'Abrir GitHub' }).getAttribute('href')).toBe('https://github.com/deducoder/telar');
			const theme = () => page.raw.locator('.telar').first().getAttribute('data-theme');
			const before = await page.raw.evaluate(() => getComputedStyle(document.querySelector('.telar')!).backgroundColor);
			await group(palette, 'Acciones').filter({ hasText: 'Cambiar tema' }).click();
			await palette.waitFor({ state: 'detached' });
			expect(await theme()).toBe('dark');
			expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('.telar')!).backgroundColor)).not.toBe(before);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('copying the install command from the search of the manual', () => {
	const { version } = JSON.parse(readFileSync(fileURLToPath(new URL('../../package.json', import.meta.url)), 'utf8')) as { version: string };
	const command = `npm install "git+ssh://git@github.com/deducoder/telar.git#v${version}"`;

	/** The clipboard of the page, which a test cannot read in WebKit: it records what is written, or refuses to write. */
	const choose = async (page: Awaited<ReturnType<typeof openManual>>, works: boolean) => {
		await page.raw.evaluate((works) => {
			const written: string[] = [];
			Object.assign(window, { written });
			Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => { if (!works) throw new Error('refused'); written.push(text); } } });
		}, works);
		await page.raw.locator('header button[aria-label="Buscar"]').click();
		await page.raw.locator('.t-palette [role="option"]', { hasText: 'Copiar instalación' }).click();
		await page.raw.locator('.t-palette').waitFor({ state: 'detached' });
	};

	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		it(`copies it and says so, on ${name}`, async () => {
			const page = await openManual('foundations/space', { ...size, reducedMotion: true });
			try {
				await choose(page, true);
				await page.raw.locator('.t-toast', { hasText: 'Comando de instalación copiado' }).waitFor();
				expect(await page.raw.evaluate(() => (window as unknown as { written: string[] }).written)).toEqual([command]);
				expect(await page.raw.locator('.t-dialog').count()).toBe(0);
			} finally {
				await page.close();
			}
		}, 60000);

		it(`says it could not copy and shows the command to copy by hand, on ${name}`, async () => {
			const page = await openManual('foundations/space', { ...size, reducedMotion: true });
			try {
				await choose(page, false);
				await page.raw.locator('.t-toast', { hasText: 'No se pudo copiar' }).waitFor();
				const dialog = page.raw.locator('.t-dialog');
				await dialog.waitFor();
				expect((await dialog.locator('.t-codeblock pre').textContent())!.trim()).toContain(command);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
				// The dialog stays inside the screen: a line longer than it scrolls inside the code block
				const box = (await dialog.boundingBox())!;
				expect(box.x).toBeGreaterThanOrEqual(0);
				expect(box.x + box.width).toBeLessThanOrEqual(size.width);
				await dialog.getByRole('button', { name: 'Cerrar', exact: true }).click();
				await dialog.waitFor({ state: 'detached' });
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

describe('the search of the manual before it opens', () => {
	it('is not asked for with the page, and arrives when ⌘K opens it', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		const asked: string[] = [];
		page.raw.on('request', (request) => asked.push(request.url()));
		try {
			await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, 'doc=components/feedback'));
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 30000 });
			expect(asked.filter((url) => /ManualSearch|CommandPalette|manual\/search\.ts/.test(url))).toEqual([]);
			await page.raw.keyboard.press('Control+k');
			await page.raw.locator('[role="dialog"][aria-label="Buscar"] input[type="search"]').waitFor();
			expect(await page.raw.evaluate(() => document.activeElement?.matches('input[type="search"]'))).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the shortcut of the search in the bar of the manual', () => {
	it.each([
		['a Mac', 'MacIntel', '⌘K'],
		['an iPad with a keyboard', 'iPad', '⌘K'],
		['Windows', 'Win32', 'Ctrl K'],
		['Linux', 'Linux x86_64', 'Ctrl K']
	])('says the keys of %s', async (_, platform, keys) => {
		const page = await openManual('start', { width: 1440, height: 900, prepare: onSystem(platform) });
		try {
			expect(await page.raw.locator('button.t-search kbd').textContent()).toBe(keys);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says no shortcut on a touch screen, where the bar is as wide as a desktop one', async () => {
		const page = await openManual('start', { width: 1440, height: 900, touch: true, prepare: onSystem('iPad') });
		try {
			expect(await page.raw.locator('button.t-search').count()).toBe(1);
			expect(await page.raw.locator('button.t-search kbd').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };
const DESKTOP = { width: 1440, height: 900, touch: false };
const REPOSITORY = 'https://github.com/deducoder/telar';

/** The footers of the manual itself: the ones an example of a page draws are the example's. */
const foots = (page: FixturePage) => page.raw.evaluate(() => [...document.querySelectorAll('footer')].filter((one) => !one.closest('[data-demo], [data-state]')).length);
const foot = (page: FixturePage) => page.raw.locator('footer[data-manual-foot]');

describe('the footer at the end of each page of the manual', () => {
	it('closes every kind of page with the content footer of Telar, once, as the last thing of the page', async () => {
		for (const size of [PHONE, DESKTOP]) {
			// The root, the start by its address, a foundation, a page of components with footers among its examples and an address with no page
			for (const path of ['', 'start', 'foundations/motion', 'components/footer', 'components/nothing']) {
				const page = await openManual(path, size);
				try {
					const where = `${path || 'root'} at ${size.width}`;
					expect(await foots(page), where).toBe(1);
					expect(await foot(page).getAttribute('class'), where).toContain('t-foot');
					// The three parts of the content footer: identity, data with a label and the strip
					for (const part of ['.top > .who > .brand', '.top > .who > .about', '.top > .cols .lbl', '.strip']) expect(await foot(page).locator(part).count(), `${where} ${part}`).toBeGreaterThan(0);
					expect(
						await page.raw.evaluate(() => {
							const own = document.querySelector('footer[data-manual-foot]')!;
							const main = document.querySelector('main')!;
							return !main.contains(own) && !own.previousElementSibling?.matches('footer') && own.getBoundingClientRect().top >= main.getBoundingClientRect().bottom;
						}),
						where
					).toBe(true);
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth), where).toBe(true);
				} finally {
					await page.close();
				}
			}
		}
	}, 180000);

	it('says what Telar is in one sentence and links the repository, its releases and the start of the manual', async () => {
		const page = await openManual('components/selection', PHONE);
		try {
			expect(await foot(page).locator('.brand').textContent()).toBe('Telar');
			expect(await foot(page).locator('.about').textContent()).toBe('Telar es un sistema de diseño hecho en Chiapas, pensado para que usar una app se sienta tan sencillo como abrir un cuaderno que ya conoces.');
			expect(await foot(page).locator('.strip span').allTextContents()).toEqual(['Hecho en Chiapas', '© 2026 DEDU']);
			const links = await foot(page).getByRole('link').evaluateAll((all) => all.map((one) => [one.textContent!.trim(), one.getAttribute('href')]));
			expect(links).toEqual([
				['deducoder/telar', REPOSITORY],
				['Releases', `${REPOSITORY}/releases`],
				['Start', '?doc=start&theme=light']
			]);
			expect(await foot(page).locator('.lbl').allTextContents()).toEqual(['Repositorio', 'Versiones publicadas', 'Manual']);
			await foot(page).getByRole('link', { name: 'Start' }).tap();
			await page.raw.waitForURL(/doc=start/);
			await page.raw.waitForSelector('html[data-ready="1"]');
			expect(await page.raw.textContent('h1')).toBe('Start');
		} finally {
			await page.close();
		}
	}, 60000);

	it('is on the page of the manual and not on an example opened full screen', async () => {
		const page = await openManual('components/selection', PHONE);
		try {
			expect(await foot(page).count()).toBe(1);
			await page.raw.locator('[data-demo="switch"]').getByRole('link', { name: 'Abrir a pantalla completa' }).tap();
			await page.raw.waitForSelector('[data-screen]');
			await page.raw.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
			expect(await page.raw.locator('footer').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('closes the whole page on a desktop, under the menu, the page and On this page, from the left edge of the menu to the right edge of the last column', async () => {
		// With On this page beside the page from 1024, and without it below
		for (const [width, path] of [[1440, 'foundations/motion'], [1280, 'components/selection'], [1024, 'foundations/space'], [800, 'start']] as const) {
			const page = await openManual(path, { ...DESKTOP, width });
			try {
				const seen = await page.raw.evaluate(() => {
					const own = document.querySelector('footer[data-manual-foot]')!.getBoundingClientRect();
					const nav = document.querySelector('nav[aria-label="Documentación"]')!;
					// The menu, the page and On this page are the columns of one grid: its right edge, inside its margin, is the one of the last
					let grid = nav.parentElement!;
					while (getComputedStyle(grid).display !== 'grid') grid = grid.parentElement!;
					const right = grid.getBoundingClientRect().right - parseFloat(getComputedStyle(grid).paddingRight);
					const columns = [...grid.children].map((one) => one.getBoundingClientRect());
					return { left: Math.round(own.left - nav.getBoundingClientRect().left), right: Math.round(own.right - right), under: columns.every((one) => own.top >= one.bottom) };
				});
				expect(seen, `${path} at ${width}`).toEqual({ left: 0, right: 0, under: true });
			} finally {
				await page.close();
			}
		}
	}, 120000);

	it('lays identity, data and strip in a row on a desktop, and stacks them below 1024, as the content footer of Telar does', async () => {
		// The footer is as wide as the page and not as its column: its form is the one the rule of Telar gives to each window
		const page = await openManual('start', DESKTOP);
		try {
			for (const [width, wide] of [[1440, true], [1280, true], [1024, true], [1023, false], [720, false], [390, false], [1440, true]] as const) {
				await page.raw.setViewportSize({ width, height: 900 });
				await page.fontsDrawn();
				const seen = await page.raw.evaluate(() => {
					const own = document.querySelector('footer[data-manual-foot]')!;
					const top = (selector: string) => Math.round(own.querySelector(selector)!.getBoundingClientRect().top);
					const strip = [...own.querySelectorAll('.strip > *')].map((one) => one.getBoundingClientRect());
					return {
						wide: getComputedStyle(own.querySelector('.top')!).display === 'grid',
						beside: top('.cols') === top('.who'),
						stripInARow: strip[1].left >= strip[0].right,
						// A data wider than its column would run into the next one
						spills: [...own.querySelectorAll('.cols > div > *')].filter((one) => one.getBoundingClientRect().right > one.parentElement!.getBoundingClientRect().right + 0.5).map((one) => one.textContent),
						page: document.documentElement.scrollWidth <= innerWidth
					};
				});
				expect(seen, `at ${width}`).toEqual({ wide, beside: wide, stripInARow: wide, spills: [], page: true });
			}
		} finally {
			await page.close();
		}
	}, 90000);

	for (const size of [PHONE, DESKTOP]) {
		it(`is drawn in the theme the person chooses, light or dark, at ${size.width}`, async () => {
			const page = await openManual('start', size);
			/** What the footer paints and what its tokens say it should, in the mode the page is in. */
			const painted = () =>
				page.raw.evaluate(() => {
					const own = document.querySelector('footer[data-manual-foot]')!;
					const probe = own.appendChild(document.createElement('i'));
					const token = (name: string) => {
						probe.style.color = `var(${name})`;
						return getComputedStyle(probe).color;
					};
					const tokens = { block: token('--surface-alt'), text: token('--text'), muted: token('--text-muted'), accent: token('--accent') };
					probe.remove();
					const of = (selector: string) => getComputedStyle(own.querySelector(selector)!).color;
					return { tokens, drawn: { block: getComputedStyle(own).backgroundColor, text: of('.brand'), muted: of('.about'), accent: of('a') } };
				});
			try {
				const light = await painted();
				expect(light.drawn).toEqual(light.tokens);
				await page.raw.getByRole('button', { name: 'Usar tema oscuro' }).click();
				await page.raw.waitForSelector('.telar[data-theme="dark"]');
				// The links of the footer ease into their colour
				await page.raw.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running'));
				const dark = await painted();
				expect(dark.drawn).toEqual(dark.tokens);
				for (const part of ['block', 'text', 'muted', 'accent'] as const) expect(dark.drawn[part], part).not.toBe(light.drawn[part]);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

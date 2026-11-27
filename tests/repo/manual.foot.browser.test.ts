import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from './browser/harness';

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
			expect(await foot(page).locator('.about').textContent()).toBe('Telar es el sistema de diseño de DEDU: tokens, estilos y componentes de Svelte en modo claro y oscuro.');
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

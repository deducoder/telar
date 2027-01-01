import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from '../browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openManual>>;
const texts = (page: Page, selector: string) => page.raw.locator(selector).allTextContents().then((all) => all.map((one) => one.replace(/\s+/g, ' ').trim()));

const SECTIONS = ['Try it', 'Examples', 'Change the view', 'Swatch', 'Typeface', 'States', 'Pill and segmented', 'Common choices', 'Segmented in a form', 'Scrolling pills', 'Switch', 'Check and radio', 'Choice row', 'With a second line', 'Fields that open', 'Group of options', 'Days of the week', 'Props', 'Which one', 'Rules'];

for (const theme of behaviorThemes) {
	describe(`a page of components as the canvas documents it: Selection (${theme})`, () => {
		it('opens with the route, the title and the lead, with no badges and no import line', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				expect((await texts(page, '[data-crumb]'))[0]).toBe('Components / Selection');
				expect(await page.raw.textContent('h1')).toBe('Selection');
				expect((await texts(page, 'p[data-description]'))[0]).toContain('Lo que elige.');
				// No badges of status, layer or board of the canvas: the lead is its whole header
				expect(await page.raw.locator('main header .t-badge, [data-meta], [data-board]').count()).toBe(0);
				expect(await page.raw.locator('main header [data-import]').count()).toBe(0);
				// What it shows is no longer the gallery of every state of every piece
				expect(await page.raw.locator('[data-piece]').count()).toBe(0);
			} finally {
				await page.close();
			}
		}, 90000);

		it('has the sections and subsections of the board, in order, each with its title, its text and a link to itself', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				expect((await texts(page, 'main h2, main h3')).map((one) => one.replace(/ ?#$/, ''))).toEqual(SECTIONS);
				const levels = await page.raw.locator('main h2, main h3').evaluateAll((all) => all.map((one) => one.tagName));
				expect(levels).toEqual(['H2', 'H2', 'H3', 'H3', 'H3', 'H2', 'H2', 'H3', 'H3', 'H3', 'H2', 'H2', 'H2', 'H3', 'H2', 'H2', 'H2', 'H2', 'H2', 'H2']);
				const ids = await page.raw.locator('main h2, main h3').evaluateAll((all) => all.map((one) => one.id));
				expect(ids[0]).toBe('try-it');
				expect(new Set(ids).size).toBe(ids.length);
				const links = await page.raw.locator('main h2 > a[href^="#"], main h3 > a[href^="#"]').evaluateAll((all) => all.map((one) => one.getAttribute('href')));
				expect(links).toEqual(ids.map((id) => `#${id}`));
				expect((await texts(page, '[data-section="common-choices"] > p'))[0]).toContain('De dos a cuatro opciones cortas y fijas');
			} finally {
				await page.close();
			}
		}, 90000);

		it('frames every demo with its stage and, under it, its bar with View code', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				const demos = page.raw.locator('[data-demo]');
				expect(await demos.count()).toBe(20);
				for (let index = 0; index < 20; index++) {
					const demo = demos.nth(index);
					expect(await demo.locator('[data-stage]').count(), `demo ${index}`).toBe(1);
					expect(await demo.locator('[data-bar] button', { hasText: /Ver código|Ocultar código/ }).count(), `demo ${index}`).toBe(1);
				}
				// What each one shows is said over it, as in every page whose first example is tried
				expect(await page.raw.locator('[data-caption]').count()).toBe(0);
				const said = await texts(page, '[data-section] > p');
				for (const one of [
					'Pill filtra o elige entre opciones sueltas. Segmented cambia la vista entre dos a cuatro opciones fijas.',
					'Dos y tres opciones en un formulario.',
					'Al inicio, deslizada hasta el final y como filtro debajo de un segmentado.',
					'Una opción elegida con sus campos; otra con los suyos, cerrada; y una sin campos.',
					'Una casilla marcada con sus campos, que se guardan con el botón de guardar de la hoja.',
					'Un interruptor con su campo suelto debajo y, aparte, el grupo de los que solo se encienden o apagan.',
					'Elige un color de un conjunto cerrado. El anillo, en el contorno del botón Secondary, marca el elegido sin pesar más que el color; el nombre va al lado o en su etiqueta.'
				]) expect(said).toContain(one);
			} finally {
				await page.close();
			}
		}, 90000);

		it('opens the code of a demo under its bar, and it is the code of that demo: what draws it, to paste as it is', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				const first = page.raw.locator('[data-demo="pill-and-segmented"]');
				await first.getByRole('button', { name: 'Ver código' }).click();
				const code = (await first.locator('[data-code] code').first().textContent())!;
				expect(code).toContain('OptionGroup');
				expect(code).toContain('t-pill');
				expect(await first.getByRole('button', { name: 'Ocultar código' }).count()).toBe(1);
				const switchDemo = page.raw.locator('[data-demo="switch"]');
				await switchDemo.getByRole('button', { name: 'Ver código' }).click();
				const switchCode = (await switchDemo.locator('[data-code] code').first().textContent())!;
				expect(switchCode).toContain('t-switch');
				expect(switchCode).not.toContain('t-pill');
			} finally {
				await page.close();
			}
		}, 90000);

		it('ends with Which one, as a table of need and use, and with the Rules of the board', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				expect(await texts(page, '[data-which] th')).toEqual(['Need', 'Use']);
				expect(await page.raw.locator('[data-which] tbody tr').count()).toBe(13);
				expect((await texts(page, '[data-which] tbody tr'))[0].replace(/\s+/g, '')).toBe('Prender o apagar algo que aplica ya Switch'.replace(/\s+/g, ''));
				// Segmented chooses a view and Tabs changes the content: the table tells them apart, one row each
				const uses = await page.raw.locator('[data-which] tbody tr').evaluateAll((all) => all.map((row) => [...row.children].map((cell) => cell.textContent!.trim())));
				expect(uses).toContainEqual(['Elegir una vista entre dos a cuatro fijas', 'Segmented']);
				expect(uses).toContainEqual(['Cambiar el contenido dentro de la misma página', 'Tabs']);
				// The Rules of the board are the last list of rules: a section may carry its own before them
				const rules = page.raw.locator('[data-rules]').last().locator('li');
				expect(await rules.count()).toBe(8);
				expect(await rules.first().textContent()).toContain('Elegido en una fila de una opción (choice row) es anillo');
				const order = await page.raw.locator('main h2').evaluateAll((all) => all.slice(-2).map((one) => one.textContent?.replace(/ ?#$/, '')));
				expect(order).toEqual(['Which one', 'Rules']);
			} finally {
				await page.close();
			}
		}, 90000);
	});
}

describe('a page of components as the canvas documents it, on a phone', () => {
	it('is as wide as the screen, with the demos and their code inside it, in light and in dark', async () => {
		for (const theme of behaviorThemes) {
			const page = await openManual('components/selection', { width: 390, height: 844, theme, touch: true });
			try {
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), theme).toBe(true);
				const stage = await page.raw.locator('[data-demo]').first().evaluate((one) => one.getBoundingClientRect().width);
				expect(stage).toBeLessThanOrEqual(390 - 32);
				await page.raw.locator('[data-demo]').first().getByRole('button', { name: 'Ver código' }).click();
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), theme).toBe(true);
				expect(await page.raw.locator('[data-which]').first().evaluate((one) => one.getBoundingClientRect().right <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}
	}, 120000);
});

describe('the import line of a page of components', () => {
	const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string };
	it('brings beside Copiar a GitHub icon, "OptionGroup en GitHub", that opens in another tab the folder of its component at the tag of the version of the manual', async () => {
		const page = await openManual('components/selection', { width: 1440, height: 900 });
		try {
			const line = page.raw.locator('[data-section="try-it"] [data-import]');
			expect(await line.locator('button, a').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')))).toEqual(['Copiar', 'OptionGroup en GitHub']);
			const link = line.getByRole('link', { name: 'OptionGroup en GitHub' });
			expect(await link.getAttribute('href')).toBe(`https://github.com/deducoder/telar/tree/v${version}/components/OptionGroup`);
			expect(await link.getAttribute('target')).toBe('_blank');
			expect(await link.getAttribute('rel')).toContain('noopener');
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([
		['copies it with the old command and says "Copiado" when the browser does not give the clipboard', true, 'Copiado', "import OptionGroup from '@deducoder/telar/components/OptionGroup.svelte';"],
		['does not say "Copiado" when nothing was copied', false, 'Copiar', '']
	])('%s', async (_, old, says, text) => {
		const page = await openManual('components/selection', { width: 1440, height: 900 });
		try {
			await page.raw.evaluate((old) => {
				const w = window as unknown as { __copied: string; __asked: number };
				w.__copied = '';
				w.__asked = 0;
				Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => (w.__asked++, Promise.reject(new Error('refused'))) } });
				document.execCommand = () => {
					if (old) w.__copied = (document.activeElement as HTMLTextAreaElement).value;
					return old;
				};
			}, old);
			const button = page.raw.locator('[data-section="try-it"] [data-import] button');
			if (old) await page.stopClock();
			await button.click();
			await page.raw.waitForFunction(() => (window as unknown as { __asked: number }).__asked === 1);
			const answer = async () => [await button.getAttribute('aria-label'), await page.raw.evaluate(() => (window as unknown as { __copied: string }).__copied)];
			if (old) {
				await expect.poll(answer).toEqual([says, text]);
				// It says it for a while: a second of its own clock, so a slow machine does not take it past the end
				await page.raw.clock.runFor(1000);
			} else await page.quiet();
			expect(await answer()).toEqual([says, text]);
		} finally {
			await page.close();
		}
	}, 60000);
});

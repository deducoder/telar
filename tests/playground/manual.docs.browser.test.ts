import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from '../browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openManual>>;
const texts = (page: Page, selector: string) => page.raw.locator(selector).allTextContents().then((all) => all.map((one) => one.replace(/\s+/g, ' ').trim()));

const SECTIONS = ['Pill and segmented', 'Common choices', 'Segmented in a form', 'Scrolling pills', 'Switch', 'Check and radio', 'Choice row', 'With a second line', 'Fields that open', 'Several in a group', 'One in a group', 'Group of options', 'Swatch', 'Days of the week', 'Which one', 'Rules'];

for (const theme of behaviorThemes) {
	describe(`a page of components as the canvas documents it: Selection (${theme})`, () => {
		it('opens with the route, the title, the lead, the badges of the board and the import line with its Copy button', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				expect((await texts(page, '[data-crumb]'))[0]).toBe('Components / Selection');
				expect(await page.raw.textContent('h1')).toBe('Selection');
				expect((await texts(page, 'p[data-description]'))[0]).toContain('Lo que elige.');
				expect(await texts(page, '[data-meta] .t-badge')).toEqual(['Decided', 'Layer 2 · System', 'Canvas 02 Selection']);
				expect(await page.raw.locator('[data-meta] .t-badge--success').textContent()).toBe('Decided');
				expect((await texts(page, '[data-import] code'))[0]).toBe("import OptionGroup from 'telar/components/OptionGroup.svelte';");
				expect(await page.raw.locator('[data-import]').getByRole('button', { name: 'Copiar' }).count()).toBe(1);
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
				expect(levels).toEqual(['H2', 'H3', 'H3', 'H3', 'H2', 'H2', 'H2', 'H3', 'H2', 'H2', 'H2', 'H2', 'H2', 'H2', 'H2', 'H2']);
				const ids = await page.raw.locator('main h2, main h3').evaluateAll((all) => all.map((one) => one.id));
				expect(ids[0]).toBe('pill-and-segmented');
				expect(new Set(ids).size).toBe(ids.length);
				const links = await page.raw.locator('main h2 > a[href^="#"], main h3 > a[href^="#"]').evaluateAll((all) => all.map((one) => one.getAttribute('href')));
				expect(links).toEqual(ids.map((id) => `#${id}`));
				expect((await texts(page, '[data-section="common-choices"] > p'))[0]).toContain('De dos a cuatro opciones cortas y fijas');
			} finally {
				await page.close();
			}
		}, 90000);

		it('frames every demo with its stage and, under it, its bar with View code and Open in the playground', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				const demos = page.raw.locator('[data-demo]');
				expect(await demos.count()).toBe(16);
				for (let index = 0; index < 14; index++) {
					const demo = demos.nth(index);
					expect(await demo.locator('[data-stage]').count(), `demo ${index}`).toBe(1);
					expect(await demo.locator('[data-bar] button', { hasText: 'Ver código' }).count(), `demo ${index}`).toBe(1);
					const open = demo.locator('[data-bar] a[aria-label="Abrir en el playground"]');
					expect(await open.getAttribute('href'), `demo ${index}`).toMatch(/\?piece=[A-Za-z]+/);
				}
				expect(await texts(page, '[data-demo] [data-caption]')).toEqual([
					'Pill filtra o elige entre opciones sueltas. Segmented cambia la vista entre dos a cuatro opciones fijas.',
					'Dos y tres opciones en un formulario.',
					'Al inicio, deslizada hasta el final y como filtro debajo de un segmentado.',
					'Una opción elegida con sus campos; otra con los suyos, cerrada; y una sin campos.',
					'Una casilla marcada con sus campos, que se guardan con el check de la hoja.',
					'Un interruptor con su campo suelto debajo y, aparte, el grupo de los que solo se encienden o apagan.',
					'Elige un color de un conjunto cerrado. El anillo, en el contorno del botón Secondary, marca el elegido sin pesar más que el color; el nombre va al lado o en su etiqueta.'
				]);
			} finally {
				await page.close();
			}
		}, 90000);

		it('opens the code of a demo under its bar, and it is the code of that demo: what draws it, to paste as it is', async () => {
			const page = await openManual('components/selection', { width: 1440, height: 900, theme });
			try {
				const first = page.raw.locator('[data-demo]').first();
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
				expect(await page.raw.locator('[data-which] tbody tr').count()).toBe(10);
				expect((await texts(page, '[data-which] tbody tr'))[0].replace(/\s+/g, '')).toBe('Prender o apagar algo que aplica ya Switch'.replace(/\s+/g, ''));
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

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

/** The titles of the rules of each page, in order: each one stands over its whole explanation. */
const rules: Record<string, { title: string; titles: string[] }> = {
	typography: { title: 'Typography', titles: ['La interfaz es la base', 'La voz solo encabeza', 'Un titular, un estilo', 'Sin antetítulos', 'Botones en Sans 400', 'Cambia el par, no la escala'] },
	'type-scale': { title: 'Type scale', titles: ['Interfaz por defecto', 'Nada bajo 13 px', 'Líneas de 62', 'Sin puntos suspensivos'] }
};

describe('the frame of the typography pages (TELAR-279)', () => {
	for (const [path, expected] of Object.entries(rules)) {
		it(`${path} has its crumb, its title and its sections in "En esta página"`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 1440, height: 900, theme: 'light' });
			try {
				expect((await page.raw.textContent('[data-crumb]'))!.trim()).toBe(`Foundations / ${expected.title}`);
				expect(await page.raw.textContent('main h1')).toBe(expected.title);
				const headings = await page.raw.$$eval('main section > h2', (nodes) => nodes.map((node) => node.textContent!.trim()));
				expect(await page.raw.$$eval('aside.toc a', (nodes) => nodes.map((node) => node.textContent!.trim()))).toEqual(headings);
			} finally {
				await page.close();
			}
		}, 60000);

		it(`${path} gives every rule a short title and its whole explanation`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 390, height: 844, theme: 'light', touch: true });
			try {
				const found = await page.raw.$$eval('main .rules > li', (nodes) => nodes.map((node) => ({ title: node.querySelector('b')?.textContent?.trim(), text: node.querySelector('span')?.textContent?.trim() ?? '' })));
				expect(found.map((one) => one.title)).toEqual(expected.titles);
				for (const one of found) expect(one.text.length, one.title).toBeGreaterThan(20);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

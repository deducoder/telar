import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { tokens } from './playground/manual/foundations/foundations';

afterAll(closeHarness);

const plain = (value: string) => value.replace('px', '');

/** The titles of the rules of each page, in order: each one stands over its whole explanation. */
const rules: Record<string, { title: string; titles: string[] }> = {
	space: { title: 'Space', titles: ['Solo la escala', `Tocar: ${plain(tokens.size.touchMin)} y ${plain(tokens.size.buttonPrimary)}`, 'Espacio, no cajas'] },
	layout: { title: 'Layout', titles: [`Todo en múltiplos de ${plain(tokens.layout.baseline)}`, 'Columnas enteras', 'El medianil separa tarjetas', 'Centrado, con eje propio', 'La hoja puede ser diálogo'] },
	radius: { title: 'Radius', titles: ['Elige por función', 'Anidado: restar', 'El foco sigue la forma', 'La forma es de Telar'] },
	motion: { title: 'Motion', titles: ['Movimiento reducido', 'Cómo sale la hoja', 'Cómo vive el menú', 'Solo con tokens'] },
	iconography: { title: 'Iconography', titles: ['El color del texto', 'Con la primera línea', 'Solo icono: con nombre', 'Marcas de redes', 'Sin emoji', 'Estados de flujo', 'Historial y lealtad'] }
};

describe('the frame of the shape and motion pages (TELAR-280)', () => {
	for (const [path, expected] of Object.entries(rules)) {
		it(`${path} has its crumb, its title and its sections in "En esta página"`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 1440, height: 900, theme: 'light' });
			try {
				expect((await page.raw.textContent('[data-crumb]', { timeout: 5000 }))!.trim()).toBe(`Foundations / ${expected.title}`);
				expect(await page.raw.textContent('main h1')).toBe(expected.title);
				const headings = await page.raw.$$eval('main section > h2', (nodes) => nodes.filter((node) => !node.closest('[data-example]')).map((node) => node.textContent!.trim()));
				expect(await page.raw.$$eval('aside.toc a', (nodes) => nodes.map((node) => node.textContent!.trim()))).toEqual(headings);
			} finally {
				await page.close();
			}
		}, 60000);

		it(`${path} gives every rule a short title and its whole explanation`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 390, height: 844, theme: 'light', touch: true });
			try {
				const found = await page.raw.$$eval('main section', (sections) =>
					[...(sections.find((one) => one.querySelector(':scope > h2')?.textContent === 'Rules')?.querySelectorAll('li') ?? [])].map((node) => ({ title: node.querySelector(':scope > b')?.textContent?.trim(), text: node.querySelector(':scope > span')?.textContent?.trim() ?? '' }))
				);
				expect(found.map((one) => one.title)).toEqual(expected.titles);
				for (const one of found) expect(one.text.length, one.title).toBeGreaterThan(20);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

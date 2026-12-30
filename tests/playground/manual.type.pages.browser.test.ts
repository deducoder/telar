import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { modes, scales, sizeOf, tokens, voices, type Mode } from './manual/foundations/foundations';

afterAll(closeHarness);

/** The titles of the rules of each page, in order: each one stands over its whole explanation. */
const rules: Record<string, { title: string; titles: string[] }> = {
	typography: { title: 'Typography', titles: ['Una serif por vista', 'La interfaz es la base', 'Un titular, un estilo', 'Sin antetítulos', 'Botones en Sans 400', 'Cambia el par, no la escala'] },
	'type-scale': { title: 'Type scale', titles: ['Interfaz por defecto', 'Solo estos nueve estilos', 'La página que se lee es aparte', 'Nada bajo 13 px', 'Líneas de 62'] }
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

const read = (path: string, theme: Mode = 'light', width = 390) => openManual(`foundations/${path}`, { width, height: 844, theme, touch: width < 720 });
const textOf = async (page: Awaited<ReturnType<typeof read>>) => (await page.raw.textContent('main'))!.replace(/\s+/g, ' ');
const links = (page: Awaited<ReturnType<typeof read>>) => page.raw.$$eval('main .see a', (nodes) => nodes.map((node) => node.getAttribute('href')!.match(/doc=([^&]+)/)![1]));

describe('the voices of Typography (TELAR-279)', () => {
	for (const mode of modes) {
		it(`shows each voice on one card, with its specimen in its own family, its name, role, use, token and value, once and in the theme in use (${mode})`, async () => {
			const page = await read('typography', mode);
			try {
				const cards = await page.raw.$$eval('main article[data-font]', (nodes) =>
					nodes.map((node) => ({
						token: (node as HTMLElement).dataset.font!,
						sample: node.querySelector('.aa')!.textContent,
						family: getComputedStyle(node.querySelector('.aa')!).fontFamily.replace(/"/g, ''),
						text: node.textContent!.replace(/\s+/g, ' '),
						value: node.querySelector('[data-value]')!.getAttribute('data-value')!
					}))
				);
				const fonts = voices(tokens);
				expect(cards.map((card) => card.token)).toEqual(fonts.map((font) => font.token));
				for (const [index, font] of fonts.entries()) {
					expect(cards[index].sample).toBe('Aa Ññ ¿ʼ');
					expect(cards[index].family).toBe(font.value.replace(/"/g, ''));
					expect(cards[index].value).toBe(font.value);
					for (const part of [font.name, font.token, font.value, ['Voice', 'Interface', 'Code'][index]]) expect(cards[index].text).toContain(part);
				}
				expect(cards[1].text).toContain('El énfasis va siempre en 500.');
				// One specimen per voice on the whole page
				expect(await page.raw.locator('main .aa').count()).toBe(3);
				expect(await page.raw.locator('main [data-example="families"]').count()).toBe(0);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('groups the cases of which voice by their voice, each with its reason', async () => {
		const page = await read('typography');
		try {
			const groups = await page.raw.$$eval('main [data-voice]', (nodes) => nodes.map((node) => ({ voice: (node as HTMLElement).dataset.voice!, count: node.querySelector('[data-count]')!.textContent!.trim(), cases: [...node.querySelectorAll('li')].map((item) => [item.querySelector('b')!.textContent!.trim(), item.querySelector('span')!.textContent!.trim()]) })));
			expect(groups.map((group) => [group.voice, group.count, group.cases.length])).toEqual([['Voz', '2', 2], ['Interfaz', '10', 10], ['Code', '1', 1]]);
			for (const group of groups) for (const [what, why] of group.cases) expect(Math.min(what.length, why.length), what).toBeGreaterThan(5);
			expect(groups[2].cases).toEqual([['Identificadores, contraseñas temporales, código', 'Hay que copiarlo letra por letra.']]);
			expect(groups[1].cases.map((one) => one[0])).toContain('Pastillas, segmentos, filtros');
		} finally {
			await page.close();
		}
	}, 60000);

	it('leaves the lang attribute to Accessibility, which tells it, and links there', async () => {
		const page = await read('typography');
		try {
			expect(await textOf(page)).not.toContain('Cada fragmento lleva su atributo');
			expect(await links(page)).toContain('foundations/accessibility');
		} finally {
			await page.close();
		}
		const told = await read('accessibility');
		try {
			expect(await textOf(told)).toContain('Cada fragmento lleva su lang');
		} finally {
			await told.close();
		}
	}, 60000);
});

describe('the styles of Type scale (TELAR-279)', () => {
	const styles = scales(tokens).flatMap((scale) => scale.styles);

	for (const mode of modes) {
		it(`shows each style once on one card, with its sample, its name, its size and its use (${mode})`, async () => {
			const page = await read('type-scale', mode);
			try {
				const cards = await page.raw.$$eval('main article[data-style]', (nodes) => nodes.map((node) => ({ name: (node as HTMLElement).dataset.style!, samples: node.querySelectorAll('.sample').length, code: node.querySelector('code')!.textContent!.trim(), size: node.querySelector('[data-size]')!.textContent!.trim(), use: node.querySelector('[data-use]')!.textContent!.trim() })));
				expect(cards.map((card) => card.name)).toEqual(styles.map((one) => one.name));
				for (const [index, one] of styles.entries()) {
					expect(cards[index]).toMatchObject({ samples: 1, code: one.name, size: sizeOf(one) });
					expect(cards[index].use.length, one.name).toBeGreaterThan(5);
				}
				const use = (name: string) => cards.find((card) => card.name === name)!.use;
				expect(use('figure')).toBe('Cifra destacada: precio, total, contador. Con tabular-nums.');
				expect(use('body')).toBe('Cuerpo de lectura.');
				const text = await textOf(page);
				for (const style of styles.filter((one) => one.mobile)) expect(text).toContain(`(${style.mobile})`);
				expect(styles.filter((one) => one.desktop).map((one) => one.name)).toEqual(['screen-title']);
				expect(text).toContain('28/36 (32/40 en computadora)');
				expect(await page.raw.locator('main table').count()).toBe(0);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('says the nine styles of the interface, when each one goes, and that a page to read has its own scale', async () => {
		const page = await read('type-scale');
		try {
			const section = page.raw.locator('main section', { has: page.raw.locator('h2', { hasText: 'Interface scale' }) });
			expect(await section.locator('> p').first().textContent()).toBe('Nueve estilos para todo texto de un componente. La serif va solo en el título de la vista.');
			expect(await section.locator('article[data-style]').evaluateAll((all) => all.map((one) => [(one as HTMLElement).dataset.style, one.querySelector('[data-use]')!.textContent]))).toEqual([
				['screen-title', 'Título de pantalla.'],
				['section-title', 'Título de lo que se abre: hoja, diálogo, panel lateral. También el de una pantalla vacía.'],
				['group-title', 'Título de sección y de grupo de opciones.'],
				['item-title', 'Título de tarjeta y de lo que se despliega.'],
				['group-name', 'Nombre de un grupo de un menú o de una lista. En gris.'],
				['text', 'Texto, campos y botones.'],
				['text-small', 'Etiqueta de un campo, texto bajo un título, avisos y pastillas.'],
				['caption', 'Ayuda, error, segunda línea de una fila, estados y barra de pestañas.'],
				['figure', 'Cifra destacada: precio, total, contador. Con tabular-nums.']
			]);
			const rules = await page.raw.$$eval('main .rules > li', (nodes) => nodes.map((node) => node.textContent!.replace(/\s+/g, ' ').trim()));
			expect(rules[1]).toContain('una prueba falla y dice cuál');
			expect(rules[2]).toContain('sus títulos van todos en serif');
		} finally {
			await page.close();
		}
	}, 60000);

	it('tells each fact once: what Accessibility and Typography tell is linked, and the reading measure stays in its rule', async () => {
		const page = await read('type-scale');
		try {
			const text = await textOf(page);
			for (const gone of ['puntos suspensivos', 'también pasan 4.5:1', 'Así un producto cambia el par']) expect(text).not.toContain(gone);
			expect(text.match(new RegExp(`máximo ${tokens.type.readingMeasure.characters} caracteres`, 'gi'))).toHaveLength(1);
			expect(await links(page)).toEqual(['foundations/typography', 'foundations/accessibility', 'foundations/states']);
		} finally {
			await page.close();
		}
		for (const [path, told] of [
			['accessibility', ['nada se corta con puntos suspensivos salvo el toast', 'También etiquetas de 13 px']],
			['typography', ['nunca la escala']]
		] as const) {
			const other = await read(path);
			try {
				const text = await textOf(other);
				for (const fact of told) expect(text).toContain(fact);
			} finally {
				await other.close();
			}
		}
	}, 120000);
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { tokens as colors } from './playground/manual/color/color';
import { tokens, type Mode } from './playground/manual/foundations/foundations';

afterAll(closeHarness);

const plain = (value: string) => value.replace('px', '');
const read = (path: string, theme: Mode = 'light', width = 390) => openManual(`foundations/${path}`, { width, height: 844, theme, touch: width < 720 });
type Opened = Awaited<ReturnType<typeof read>>;
/** What a part of the page says, once its text has no line breaks of its own. */
const textOf = async (page: Opened, selector = 'main') => (await page.raw.textContent(selector, { timeout: 5000 }))!.replace(/\s+/g, ' ');
const links = (page: Opened) => page.raw.$$eval('main .see a', (nodes) => nodes.map((node) => node.getAttribute('href')!.match(/doc=([^&]+)/)![1]));
/** The title and the text of each block that matches. */
const blocks = (page: Opened, selector: string) =>
	page.raw.$$eval(selector, (nodes) => nodes.map((node) => ({ title: node.querySelector('b')?.textContent?.trim() ?? '', text: node.querySelector('p, :scope > span')?.textContent?.replace(/\s+/g, ' ').trim() ?? '' })));

/** The titles of the rules of each section of a page, in order: each one stands over its whole explanation. */
const framed: Record<string, { title: string; rules: Record<string, string[]> }> = {
	accessibility: {
		title: 'Accessibility',
		rules: {
			focus: ['Solo con teclado', 'Entra y vuelve', 'Orden visual', 'Color del control', 'El enlace, sin anillo'],
			labels: ['Si hay texto, no hay etiqueta', 'Un nombre por acción', 'Al tocar, actúa', 'Cumple WCAG 1.4.13'],
			rules: ['Elementos reales', 'Nombre en cada icono', 'Nunca solo por color', 'Deshabilitado sin opacidad', 'El error, junto al campo', 'Idiomas y texto completo', '320 y 200 %']
		}
	}
};

describe('the frame of the screen and accessibility pages (TELAR-281)', () => {
	for (const [path, expected] of Object.entries(framed)) {
		it(`${path} has its crumb, its title and its sections in "En esta página"`, async () => {
			const page = await read(path, 'light', 1440);
			try {
				expect((await page.raw.textContent('[data-crumb]', { timeout: 5000 }))!.trim()).toBe(`Foundations / ${expected.title}`);
				expect(await page.raw.textContent('main h1')).toBe(expected.title);
				const headings = await page.raw.$$eval('main section > :is(h2, h3)', (nodes) => nodes.map((node) => node.textContent!.trim()));
				expect(await page.raw.$$eval('aside.toc nav a', (nodes) => nodes.map((node) => node.textContent!.trim()))).toEqual(headings);
			} finally {
				await page.close();
			}
		}, 60000);

		it(`${path} gives every rule a short title and its whole explanation, and draws no table`, async () => {
			const page = await read(path);
			try {
				for (const [section, titles] of Object.entries(expected.rules)) {
					const found = await blocks(page, `main section[data-section="${section}"] ol.rules > li`);
					expect(found.map((one) => one.title), section).toEqual(titles);
					for (const one of found) expect(one.text.length, one.title).toBeGreaterThan(20);
				}
				expect(await page.raw.locator('main ul.rules, main table').count()).toBe(0);
				// Rules never touch the piece they follow
				const gaps = await page.raw.$$eval('main section > * + ol.rules', (nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top - node.previousElementSibling!.getBoundingClientRect().bottom)));
				for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(12);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

describe('the minimums and the labels of Accessibility (TELAR-281)', () => {
	it('shows each contrast minimum of the tokens on a block with its figure, what it is for and its note', async () => {
		const page = await read('accessibility');
		try {
			const { contrast } = colors.accessibility;
			// A filled block, with no outline
			expect(await page.raw.$$eval('main [data-contrast]', (nodes) => [...new Set(nodes.map((node) => getComputedStyle(node).borderTopWidth))])).toEqual(['0px']);
			const found = await page.raw.$$eval('main [data-contrast]', (nodes) => nodes.map((node) => [(node as HTMLElement).dataset.contrast, node.querySelector('.figure')!.textContent!.trim(), node.querySelector('b')!.textContent!.trim()]));
			expect(found).toEqual([
				['text', `${contrast.text}:1`, 'Texto de cualquier tamaño'],
				['status-tint', `${contrast.text}:1`, 'Texto de estado sobre su tinte'],
				['large-text', `${contrast.largeText}:1`, `Texto de ${plain(contrast.largeTextFrom)} px o más`],
				['control-border', `${contrast.controlBorder}:1`, 'Borde de control e icono que informa'],
				['focus-ring', `${contrast.focusRing}:1`, 'Anillo de foco']
			]);
			const text = await textOf(page);
			for (const note of ['También etiquetas de 13 px', 'warning en claro baja a 4.47:1', 'line-strong pasa; line no marca controles.', 'por eso pasa aunque sea delgado.']) expect(text).toContain(note);
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows each part of the label of an icon button on a block with its value, and keeps the sizes of what is touched', async () => {
		const page = await read('accessibility');
		try {
			const parts = await blocks(page, 'li[data-tip]');
			expect(parts.map((one) => one.title)).toEqual(['Text', 'Look', 'Position', 'Timing', 'Dismiss']);
			for (const one of parts) expect(one.text.length, one.title).toBeGreaterThan(40);
			const text = await textOf(page);
			expect(text).toContain(`Todo lo que se toca mide ${plain(tokens.size.touchMin)} px como mínimo; el botón principal mide ${plain(tokens.size.buttonPrimary)}.`);
			expect(text).toContain(`Las pantallas funcionan a ${colors.accessibility.minWidth} de ancho y con el texto al ${colors.accessibility.textZoom}.`);
		} finally {
			await page.close();
		}
	}, 60000);

	it('leaves reduced motion to Motion, which tells it whole, and links there', async () => {
		const page = await read('accessibility');
		try {
			expect(await textOf(page)).not.toContain('prefers-reduced-motion');
			expect(await links(page)).toEqual(['foundations/color-roles', 'foundations/motion']);
		} finally {
			await page.close();
		}
		const told = await read('motion');
		try {
			expect(await textOf(told)).toMatch(/Con prefers-reduced-motion los desplazamientos pasan a \d+(px)? y las duraciones a \d+ ms/);
		} finally {
			await told.close();
		}
	}, 60000);
});

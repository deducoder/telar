import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, openManual } from '../browser/harness';
import { tokens as colors } from './manual/color/color';
import { tokens, type Mode } from './manual/foundations/foundations';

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
	},
	'screens-and-order': {
		title: 'Screens and order',
		rules: {
			kinds: ['¿Regresas o vuelves?', 'Una fila abre una hoja', 'La dirección no decide', 'Cambiar de pestaña', 'Una tarea encima', 'Un paso más adentro'],
			notices: ['Según su alcance', 'Los controles no se mueven', 'El aviso no repite', 'Un aviso nunca flota', 'Un tema, un lugar'],
			order: ['Order by work', 'Group by object', 'Declared order', 'Tabs', 'What configures a place'],
			settings: ['Donde cambia algo', 'Un solo renglón', 'Listas como sección', 'Solo switches, sin Guardar']
		}
	},
	'desktop-screens': {
		title: 'Desktop screens',
		rules: { board: ['Zonas', 'Navegación'], panel: ['Detalle'], narrow: ['Columnas'], dialog: ['Modo de vista', 'Un diálogo a la vez'], tablet: [] }
	}
};

/** The pages of written rules, with their title: `manual.screens.rules.test.ts` reads what each one says. */
const written: Record<string, string> = { 'screen-flows': 'Screen flows' };

describe('a page of written rules', () => {
	for (const [path, title] of Object.entries(written)) {
		for (const mode of ['light', 'dark'] as Mode[]) {
			it(`${path} shows its title, its sections in "En esta página" and its rules as points, with no example (${mode})`, async () => {
				for (const width of [320, 1440]) {
					const page = await read(path, mode, width);
					try {
						expect((await page.raw.textContent('[data-crumb]', { timeout: 5000 }))!.trim()).toBe(`Foundations / ${title}`);
						expect(await page.raw.textContent('main h1')).toBe(title);
						const headings = await page.raw.$$eval('main section > :is(h2, h3)', (nodes) => nodes.map((node) => node.textContent!.trim()));
						if (width === 1440) expect(await page.raw.$$eval('aside.toc nav a', (nodes) => nodes.map((node) => node.textContent!.trim()))).toEqual(headings);
						expect(await page.raw.locator('main :is(iframe, svg, img, table, [data-device], [data-pane], [data-example])').count()).toBe(0);
						const points = await page.raw.$$eval('main section > ul.rules > li', (nodes) => nodes.map((node) => ({ bullet: getComputedStyle(node).listStyleType, size: getComputedStyle(node).fontSize, idea: getComputedStyle(node.querySelector('b')!).fontWeight, box: getComputedStyle(node).backgroundColor })));
						expect(points.length).toBeGreaterThan(headings.length);
						for (const point of points) expect(point).toEqual({ bullet: 'disc', size: '15px', idea: '500', box: 'rgba(0, 0, 0, 0)' });
						expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${width}`).toBe(true);
					} finally {
						await page.close();
					}
				}
			}, 60000);
		}
	}
});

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
				// A list of blocks never touches the piece it follows; under its title it keeps the space of the other pages
				const gaps = await page.raw.$$eval('main section > * + :is(ol.rules, ul.tiles)', (nodes) => nodes.map((node) => ({ titled: node.previousElementSibling!.matches('h2, h3'), gap: Math.round(node.getBoundingClientRect().top - node.previousElementSibling!.getBoundingClientRect().bottom) })));
				for (const one of gaps) if (one.titled) expect(one.gap).toBe(8); else expect(one.gap).toBeGreaterThanOrEqual(12);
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

describe('the kinds of surface and the order of Screens and order (TELAR-281)', () => {
	for (const mode of ['light', 'dark'] as Mode[]) {
		it(`shows a page, a sheet, a section and a dialog on a block each, with its drawing in the colors of the theme (${mode})`, async () => {
			const page = await read('screens-and-order', mode);
			try {
				const found = await blocks(page, 'article[data-kind]');
				expect(found.map((one) => one.title)).toEqual(['Page', 'Sheet', 'Section', 'Dialog']);
				for (const one of found) expect(one.text.length, one.title).toBeGreaterThan(60);
				// The main action of each drawing is painted in the accent of the theme the page is open in
				const actions = await page.raw.$$eval('article[data-kind] svg .action', (nodes) =>
					nodes.map((node) => {
						const probe = document.createElement('i');
						probe.style.color = 'var(--accent)';
						node.closest('article')!.append(probe);
						const accent = getComputedStyle(probe).color;
						probe.remove();
						return getComputedStyle(node).fill === accent;
					})
				);
				expect(actions).toEqual([true, true, true, true]);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('defines each piece for the person who uses the app and what each of the three movements means (TELAR-459)', async () => {
		const page = await read('screens-and-order');
		try {
			const kinds = Object.fromEntries((await blocks(page, 'article[data-kind]')).map((one) => [one.title, one.text]));
			expect(kinds.Page).toContain('Un lugar principal de la app');
			expect(kinds.Page).toContain('desde la barra de pestañas en el teléfono o desde la navegación lateral en la computadora');
			expect(kinds.Sheet).toContain('Una tarea sobre el lugar donde estás');
			expect(kinds.Sheet).toContain('el lugar se sigue viendo detrás y, al cerrarla, sigues donde estabas');
			expect(kinds.Section).toContain('Un paso dentro de la tarea de una hoja');
			expect(kinds.Dialog).toContain('Una pregunta que detiene todo');
			const rules = Object.fromEntries((await blocks(page, 'section[data-section="kinds"] ol.rules > li')).map((one) => [one.title, one.text]));
			expect(rules['Una fila abre una hoja']).toContain('Una fila nunca abre una página: abre una hoja');
			expect(rules['Cambiar de pestaña']).toContain('un paso corto de lado');
			expect(rules['Una tarea encima']).toContain('sube desde abajo');
			expect(rules['Un paso más adentro']).toContain('desliza desde la derecha');
			// The rule of three levels that made a page of a deep sheet no longer stands
			expect(await textOf(page, 'section[data-section="kinds"]')).not.toContain('ya es pantalla');
			expect(await page.raw.textContent('section[data-section="kinds"] > h2')).toBe('Page, sheet, section or dialog');
		} finally {
			await page.close();
		}
	}, 60000);

	it('tells once what the rules said twice, and links to Screen flows', async () => {
		const page = await read('screens-and-order');
		try {
			const text = await textOf(page);
			expect(text).not.toContain('tres líneas para el título');
			expect(text).not.toContain('El aviso va debajo de los controles, encima del contenido');
			expect(await textOf(page, 'section[data-section="notices"]')).toContain('un aviso lo dice y lleva la acción que va al lugar donde se cambia');
			expect(await textOf(page, 'section[data-section="notices"]')).toContain('Los avisos que aparecen y desaparecen van debajo de esos controles, nunca encima');
			expect(await textOf(page, 'section[data-section="settings"] > h2 + p')).toContain('se abre con un botón de icono (tune) a la derecha del título de la pantalla de pestaña, del mismo tipo que cerrar y regresar, siempre en ese lugar (Navigation, Header).');
			expect(text.match(/\(tune\)/g)).toHaveLength(1);
			expect(await links(page)).toEqual(['foundations/screen-flows']);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the rules of Screen flows (TELAR-281)', () => {
	it('tells in each section what a rule said again', async () => {
		const page = await read('screen-flows');
		try {
			const told: [string, string][] = [
				['lines', 'Cada pantalla toma la más baja en la que su variante más alta termine al menos 80 arriba de la acción principal.'],
				['keyboard', 'la zona de abajo se queda en su lugar, con su pie y su lugar reservado, aunque el teclado la tape: nunca sube sobre el contenido.'],
				['legal', 'Los términos son una página para leer (t-read): una columna centrada que no pasa de 640 de ancho, con el margen de las demás páginas en el teléfono y su cabeza, sus secciones y su pie a 24. Sus listas (t-legal) llevan sangría, la letra de los párrafos y 8 entre puntos.'],
				['legal', 'Términos actualizados es un paso para entrar: pantalla con las tres zonas, sin ayuda ni regresar; cerrar sesión es su acción de texto.'],
				['legal', 'cada novedad es una línea con su icono en un círculo de 40 con el tinte del acento (t-icircle), que dice qué se agregó. Entendido la cierra.'],
				['lines', 'alta 112, media 176, baja 240'],
				['zones', 'A 8 de la orilla: regresar a la izquierda si hay a dónde y ayuda a la derecha.'],
				['zones', 'la acción principal a todo el ancho, el lugar de la acción de texto (reservado aunque no haya) y el mini pie.']
			];
			for (const [section, fact] of told) expect(await textOf(page, `section[data-section="${section}"]`), fact).toContain(fact);
			const text = await textOf(page);
			for (const [, fact] of told) expect(text.split(fact), fact).toHaveLength(2);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the status screens in their tone of Screen flows', () => {
	const tones = [
		['status-waiting', 'muted'],
		['status-attention', 'warning'],
		['status-done', 'success'],
		['status-failed', 'danger']
	] as const;

	it('tells the rule in its section', async () => {
		const page = await read('screen-flows', 'light', 1440);
		try {
			expect(await textOf(page, 'section[data-section="tones"]')).toContain('el mismo símbolo y el mismo tono que su badge');
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes only the circle and its texts from one status to another: the title starts on the same line and the main action stays at the foot', async () => {
		const places: number[][] = [];
		for (const [screen, tone] of tones) {
			const page = await openFixture('ManualScreen', { width: 390, height: 844, touch: true, props: { screen } });
			try {
				expect(await page.evaluate(() => [...document.querySelector('.t-flow-content > .t-statehead')!.classList].filter((one) => one.startsWith('t-statehead'))), screen).toEqual(['t-statehead', `t-statehead--${tone}`]);
				const title = await page.rect('.t-statehead h1');
				const action = await page.rect('.t-flow-bottom .t-btn--primary');
				places.push([Math.round(title.top), Math.round(action.bottom)]);
			} finally {
				await page.close();
			}
		}
		expect(places.map(String), JSON.stringify(places)).toEqual(places.map(() => String(places[0])));
		expect(places[0][0]).toBe(240);
	}, 120000);
});

describe('the rules of Desktop screens (TELAR-281)', () => {
	it('puts each rule over the screens it tells about, with no section of its own, and keeps its values', async () => {
		const page = await read('desktop-screens');
		try {
			expect(await page.raw.$$eval('main section > h2', (nodes) => nodes.map((node) => node.textContent!.trim()))).toEqual(['Board', 'Detail in the side panel', 'Fewer than three columns', 'View mode and confirmation', 'Tablet']);
			const over = await page.raw.$$eval('main section > ol.rules', (nodes) => nodes.map((node) => node.getBoundingClientRect().bottom + 12 <= node.parentElement!.querySelector('[data-pane]')!.getBoundingClientRect().top));
			expect(over).toEqual([true, true, true, true]);
			// Two screens in a row are two pieces
			const apart = await page.raw.$$eval('main section > [data-pane] + [data-pane]', (nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top - node.previousElementSibling!.getBoundingClientRect().bottom)));
			expect(apart).toEqual([12, 12]);
			const told: [string, string][] = [
				['board', 'con 16 de margen y 24 entre ellos'],
				['board', 'Abierta (248) desde 1280; debajo empieza recogida (72).'],
				['panel', 'panel a la derecha en escritorio (400; 360 en 1024), hoja en tablet y teléfono.'],
				['narrow', 'caben de al menos 280'],
				['dialog', 'un diálogo centrado de 560 con velo'],
				['dialog', 'Nunca un diálogo sobre otro.']
			];
			for (const [section, fact] of told) expect(await textOf(page, `section[data-section="${section}"]`), fact).toContain(fact);
		} finally {
			await page.close();
		}
	}, 60000);
});

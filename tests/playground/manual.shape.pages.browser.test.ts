import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { baseSet } from './manual/icons/icons';
import { breakpoints, curves, durations, modes, motionRows, proximity, radii, steps, tokens, type Mode } from './manual/foundations/foundations';

afterAll(closeHarness);

const plain = (value: string) => value.replace('px', '');

/** The titles of the rules of each page, in order: each one stands over its whole explanation. */
const rules: Record<string, { title: string; titles: string[] }> = {
	space: { title: 'Space', titles: ['Solo la escala', 'Espacio, no cajas'] },
	layout: { title: 'Layout', titles: [`Todo en múltiplos de ${plain(tokens.layout.baseline)}`, 'Columnas enteras', 'El medianil separa tarjetas', 'Centrado, con eje propio', 'El producto elige la pieza de cada tamaño'] },
	radius: { title: 'Radius', titles: ['Elige por función', 'El foco sigue la forma', 'La forma es de Telar'] },
	motion: { title: 'Motion', titles: ['Movimiento reducido', 'Solo con tokens'] },
	iconography: { title: 'Iconography', titles: ['El color del texto', 'Con la primera línea', 'Marcas de redes', 'Sin emoji', 'Estados de flujo', 'Historial y lealtad'] },
	statuses: { title: 'Statuses', titles: ['Estado o tono', 'Nunca solo el color', 'Aviso y error', 'Lo que no es un estado'] }
};

describe('the frame of the shape and motion pages (TELAR-280)', () => {
	for (const [path, expected] of Object.entries(rules)) {
		it(`${path} has its crumb, its title and its sections in "En esta página"`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 1440, height: 900, theme: 'light' });
			try {
				expect((await page.raw.textContent('[data-crumb]', { timeout: 5000 }))!.trim()).toBe(`Foundations / ${expected.title}`);
				expect(await page.raw.textContent('main h1')).toBe(expected.title);
				// The families and the moments of Motion are told under their section, so "En esta página" lists them too
				const headings = await page.raw.$$eval('main section > :is(h2, h3)', (nodes) => nodes.filter((node) => !node.closest('[data-example]')).map((node) => node.textContent!.trim()));
				expect(await page.raw.$$eval('aside.toc a', (nodes) => nodes.map((node) => node.textContent!.trim()))).toEqual(headings);
			} finally {
				await page.close();
			}
		}, 60000);

		it(`${path} gives every rule a short title and its whole explanation`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 390, height: 844, theme: 'light', touch: true });
			try {
				const found = await page.raw.$$eval('main section', (sections) =>
					[...(sections.find((one) => one.querySelector(':scope > h2')?.textContent === 'Rules')?.querySelectorAll('.rules > li') ?? [])].map((node) => ({ title: node.querySelector(':scope > b')?.textContent?.trim(), text: node.querySelector(':scope > span')?.textContent?.trim() ?? '' }))
				);
				expect(found.map((one) => one.title)).toEqual(expected.titles);
				for (const one of found) expect(one.text.length, one.title).toBeGreaterThan(20);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

const read = (path: string, theme: Mode = 'light', width = 390) => openManual(`foundations/${path}`, { width, height: 844, theme, touch: width < 720 });
type Opened = Awaited<ReturnType<typeof read>>;
const textOf = async (page: Opened) => (await page.raw.textContent('main'))!.replace(/\s+/g, ' ');
const links = (page: Opened) => page.raw.$$eval('main .see a', (nodes) => nodes.map((node) => node.getAttribute('href')!.match(/doc=([^&]+)/)![1]));
/** What a page says, once its text has no line breaks of its own. */
const says = async (path: string, ...facts: string[]) => {
	const page = await read(path);
	try {
		const text = await textOf(page);
		for (const fact of facts) expect(text, `${path}: ${fact}`).toContain(fact);
	} finally {
		await page.close();
	}
};

describe('the distances and the scale of Space (TELAR-280)', () => {
	const jumps = proximity(tokens);
	const step = (name: string) => parseFloat(steps(tokens).find((one) => one.name === name)!.value);

	for (const mode of modes) {
		it(`draws the three distances by how related the pieces are, each gap as big as it says, once and in the theme in use (${mode})`, async () => {
			const page = await read('space', mode);
			try {
				const found = await page.raw.$$eval('main [data-distance]', (nodes) =>
					nodes.map((node) => ({
						name: (node as HTMLElement).dataset.distance!,
						gaps: [...node.querySelectorAll<HTMLElement>('[data-gap]')].map((gap) => [Number(gap.dataset.gap), gap.getBoundingClientRect()[gap.dataset.axis === 'x' ? 'width' : 'height']]),
						stage: getComputedStyle(node.querySelector('.stage')!).backgroundColor
					}))
				);
				expect(found.map((one) => one.name)).toEqual(['inside', 'between', 'sections']);
				const wanted = [[step('space-1'), jumps.inside, jumps.inside, jumps.inside], [jumps.between, jumps.groups], [jumps.sections.mobile]];
				for (const [index, one] of found.entries()) {
					expect(one.gaps.map((gap) => gap[0]), one.name).toEqual(wanted[index]);
					for (const [said, drawn] of one.gaps) expect(drawn, `${one.name} ${said}`).toBeCloseTo(said, 1);
				}
				const alt = await page.raw.$eval('.telar', (node) => {
					const probe = node.appendChild(document.createElement('i'));
					probe.style.background = 'var(--surface-alt)';
					const painted = getComputedStyle(probe).backgroundColor;
					probe.remove();
					return painted;
				});
				for (const one of found) expect(one.stage).toBe(alt);
				// A title stands from what it heads as far as the card next to it says
				const headed = await page.raw.$$eval('main [data-distance="sections"] .title', (nodes) => nodes.map((node) => node.nextElementSibling!.getBoundingClientRect().top - node.getBoundingClientRect().bottom));
				expect(headed).toHaveLength(2);
				for (const room of headed) expect(room).toBeCloseTo(jumps.titleToContent, 1);
				const text = await textOf(page);
				for (const caption of ['Dentro de un grupo', 'Entre piezas', 'Entre secciones', `${jumps.titleToContent} título y su contenido`]) expect(text).toContain(caption);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('shows each step of the scale once, with its token, its value, a bar and its relationship', async () => {
		const page = await read('space');
		try {
			const found = await page.raw.$$eval('main ol.scale > li', (nodes) => nodes.map((node) => ({ token: node.querySelector('code')!.textContent, bar: node.querySelectorAll('.bar').length, relationship: node.querySelector('[data-use]')!.textContent!.trim() })));
			expect(found.map((one) => one.token)).toEqual(steps(tokens).map((one) => `--${one.name}`));
			for (const one of found) {
				expect(one.bar, one.token!).toBe(1);
				expect(one.relationship.length, one.token!).toBeGreaterThan(10);
			}
			expect(await page.raw.locator('main table').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('tells proximity here and nowhere else: Layout keeps the jump of each width, and Accessibility what is touched, both linked', async () => {
		const page = await read('space');
		try {
			expect(await links(page)).toEqual(['foundations/layout', 'foundations/accessibility']);
			expect(await textOf(page)).not.toContain('Áreas táctiles');
		} finally {
			await page.close();
		}
		const layout = await read('layout');
		try {
			expect(await layout.raw.locator('main h2', { hasText: /^Proximity$/ }).count()).toBe(0);
			expect(await layout.raw.locator('main [data-example="proximity"]').count()).toBe(0);
		} finally {
			await layout.close();
		}
		await says('accessibility', `Todo lo que se toca mide ${plain(tokens.size.touchMin)} px como mínimo; un botón y un campo miden ${plain(tokens.size.control.touch)}. En una computadora con ratón se ven de ${plain(tokens.size.control.mouse)} y, chicos, de ${plain(tokens.size.controlSmall.mouse)}.`);
	}, 120000);
});

describe('the breakpoints and the centered cases of Layout (TELAR-280)', () => {
	it('draws each breakpoint on one card, with as many columns as it has and its data by name', async () => {
		const page = await read('layout');
		try {
			const cards = await page.raw.$$eval('main article[data-breakpoint]', (nodes) =>
				nodes.map((node) => ({ name: (node as HTMLElement).dataset.breakpoint!, columns: [...node.querySelectorAll('.cols > i')].filter((one) => one.getBoundingClientRect().width > 0).length, labels: [...node.querySelectorAll('dt')].map((one) => one.textContent), navigation: node.querySelector('dd:last-of-type')!.textContent!.trim() }))
			);
			const all = breakpoints(tokens);
			expect(cards.map((card) => card.name)).toEqual(all.map((one) => one.name));
			for (const [index, one] of all.entries()) {
				expect(cards[index].columns, one.name).toBe(one.columns);
				expect(cards[index].labels).toEqual(['Columns', 'Margin', 'Gutter', 'Container', 'Sections', 'Navigation']);
				expect(cards[index].navigation).toBe(one.navigation);
			}
			expect(await page.raw.locator('main section > .scroll').count()).toBe(0);
			// A breakpoint card is drawn like any card of the manual: nothing of the screen drawn below leaks into it
			const drawn = await page.raw.$$eval('main article[data-breakpoint]', (nodes) => nodes.map((node) => [getComputedStyle(node).backgroundColor, getComputedStyle(node).fontSize === getComputedStyle(node.parentElement!).fontSize]));
			for (const one of drawn) expect(one).toEqual(['rgba(0, 0, 0, 0)', true]);
			// No label runs into its value
			expect(await page.raw.$$eval('main article[data-breakpoint] dt', (nodes) => nodes.filter((node) => node.scrollWidth > node.clientWidth).map((node) => node.textContent))).toEqual([]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('titles each case that is centered, with its example', async () => {
		const page = await read('layout');
		try {
			const cases = await page.raw.$$eval('main [data-centered] > li', (nodes) => nodes.map((node) => [node.querySelector('b')!.textContent, node.querySelector('span')!.textContent!.trim()]));
			expect(cases.map((one) => one[0])).toEqual(['Identidad', 'Estado vacío o de éxito', 'Pantalla de un solo foco', 'Aviso de un solo mensaje']);
			for (const [what, example] of cases) expect(example!.length, what!).toBeGreaterThan(10);
			expect(await textOf(page)).toContain('Se centra cuando es:');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the radii of Radius (TELAR-280)', () => {
	for (const mode of modes) {
		it(`shows each radius and the 0 on one card with its number, what it is for and its corner at its real size in gray, and nothing more (${mode})`, async () => {
			const page = await read('radius', mode);
			try {
				const cards = await page.raw.$$eval('main article[data-radius]', (nodes) => {
					// The gray of the figures of Motion, as this mode paints it
					const probe = document.createElement('i');
					probe.style.background = 'var(--line-strong)';
					nodes[0].append(probe);
					const gray = getComputedStyle(probe).backgroundColor;
					probe.remove();
					return nodes.map((node) => {
						const corner = node.querySelector('[data-corner]')!;
						const box = node.getBoundingClientRect();
						return {
							number: node.querySelector('[data-value]')!.textContent!.trim(),
							means: node.querySelector('[data-means]')!.textContent!.trim(),
							text: node.textContent!.replace(/\s+/g, ' ').trim(),
							corner: [getComputedStyle(corner).borderTopLeftRadius, corner.getBoundingClientRect().width, corner.getBoundingClientRect().height],
							gray: getComputedStyle(corner).backgroundColor === gray,
							row: Math.round(box.top),
							code: node.querySelectorAll('code').length
						};
					});
				});
				const wanted = radii(tokens);
				expect(cards.map((card) => card.number)).toEqual([...wanted.map((one) => String(one.px)), '0']);
				expect(cards.map((card) => card.corner)).toEqual([...wanted.map((one) => [one.value, 56, 56]), ['0px', 56, 56]]);
				for (const card of cards) {
					expect(card.gray, card.number).toBe(true);
					expect(card.means.length, card.number).toBeGreaterThan(10);
					// Its number and what it is for, and nothing more: no token, no use and no never
					expect(card.text, card.number).toBe(`${card.number} ${card.means}`);
					expect(card.code, card.number).toBe(0);
				}
				expect(cards[0].means).toBe('Se toca, o es una barra de una sola altura.');
				// Two to a row on a phone
				expect(cards.map((card) => card.row).filter((row, index, all) => all.indexOf(row) === index)).toHaveLength(3);
				expect(await page.raw.locator('main table, main [data-example="five"]').count()).toBe(0);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('keeps in Nesting what only the rule and the table by component said', async () => {
		const page = await read('radius');
		try {
			const text = await textOf(page);
			expect(text).toContain('Si el resultado no está en la escala, se usa el valor más cercano hacia arriba. El checkbox, una pieza de 20 px, lleva 6.');
			expect(text).not.toContain('Anidado: adentro = afuera');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the movement of Motion (TELAR-280)', () => {
	const product = motionRows(tokens, 'product');
	const moved = [...curves(tokens), ...durations(tokens)].map((one) => one.name);

	it('tells the value and the use of each curve and duration next to its track, and keeps the other tokens on cards', async () => {
		const page = await read('motion');
		try {
			const tracks = await page.raw.$$eval('main [data-track]', (nodes) => nodes.map((node) => ({ name: (node as HTMLElement).dataset.track!, value: node.querySelector('[data-value]')?.textContent?.trim(), use: node.querySelector('[data-use]')?.textContent?.trim() ?? '' })));
			expect(tracks.map((one) => one.name)).toEqual(moved);
			for (const track of tracks) {
				const wanted = product.find((one) => one.token === `--${track.name}`)!;
				expect([track.value, track.use], track.name).toEqual([wanted.value, wanted.usage]);
			}
			expect(await page.raw.$$eval('main ul.tokens [data-motion]', (nodes) => nodes.map((node) => (node as HTMLElement).dataset.motion))).toEqual([...product.filter((one) => !moved.includes(one.token.slice(2))), ...motionRows(tokens, 'editorial')].map((one) => one.token));
			expect(await page.raw.locator('main table').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens a value too long to be read at a glance', async () => {
		const page = await read('motion');
		try {
			const long = product.filter((one) => one.value.length > 60);
			expect(long.length).toBeGreaterThan(0);
			expect(await page.raw.$$eval('main details', (nodes) => nodes.map((node) => node.closest('[data-motion]')!.getAttribute('data-motion')))).toEqual(long.map((one) => one.token));
			const value = page.raw.locator(`main [data-motion="${long[0].token}"] [data-value]`);
			expect(await value.isVisible()).toBe(false);
			await page.raw.locator('main details summary', { hasText: 'Ver el valor completo' }).first().click();
			expect(await value.isVisible()).toBe(true);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('titles each principle and tells in them how the sheet leaves and the menu lives, once', async () => {
		const page = await read('motion');
		try {
			const principles = await page.raw.$$eval('main [data-principles] > li', (nodes) => Object.fromEntries(nodes.map((node) => [node.querySelector('b')!.textContent!, node.querySelector('span')!.textContent!.replace(/\s+/g, ' ').trim()])));
			expect(Object.keys(principles)).toHaveLength(10);
			expect(principles['Entra frenando, sale acelerando']).toContain('sale con --motion-exit y --ease-exit');
			expect(principles['Nace de donde viene']).toContain('El menú llega entero, 8 px desde su botón');
			expect(principles['Nace de donde viene']).toContain('Lo que llega se va por el mismo camino, más rápido.');
			expect(principles['Se puede interrumpir']).toContain('Si la sueltas cerca, regresa con --motion-slide y --spring.');
			const text = await textOf(page);
			expect(text).not.toContain('Salidas: la hoja baja');
			expect(text).toContain('Movimiento reducido inactivo.');
			expect(text.match(/las duraciones a \d+ ms/g)).toHaveLength(1);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the icons of Iconography (TELAR-280)', () => {
	for (const mode of modes) {
		it(`shows the set once, in the color of the text of the theme in use (${mode})`, async () => {
			const page = await read('iconography', mode);
			try {
				const cells = await page.raw.$$eval('main ul[data-example="base-set"] > li', (nodes) => nodes.map((node) => ({ name: node.querySelector('small')!.textContent!, same: getComputedStyle(node.querySelector('svg')!).fill === getComputedStyle(node.closest('.telar')!).color })));
				expect(cells.map((cell) => cell.name)).toEqual(baseSet.map((icon) => icon.name));
				for (const cell of cells) expect(cell.same, cell.name).toBe(true);
				expect(await page.raw.locator('main table').count()).toBe(0);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('shows each size on one card, with the icon at that size, what it goes next to and where', async () => {
		const page = await read('iconography');
		try {
			const cards = await page.raw.$$eval('main article[data-size]', (nodes) => nodes.map((node) => ({ size: Number((node as HTMLElement).dataset.size), drawn: node.querySelector('.demo svg')!.getBoundingClientRect().width, labels: [...node.querySelectorAll('dt')].map((one) => one.textContent), values: [...node.querySelectorAll('dd')].map((one) => one.textContent!.trim().length) })));
			expect(cards.map((card) => card.size)).toEqual([16, 20, 22, 24]);
			for (const card of cards) {
				expect(card.drawn).toBe(card.size);
				expect(card.labels).toEqual(['Junto a', 'Dónde']);
				expect(Math.min(...card.values), String(card.size)).toBeGreaterThan(3);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the symbol of each meaning next to it', async () => {
		const page = await read('iconography');
		try {
			const found = await page.raw.$$eval('main li[data-meaning]', (nodes) => nodes.map((node) => ({ drawn: [...node.querySelectorAll('svg path')].map((path) => path.getAttribute('d')), named: [...node.querySelectorAll('code')].map((code) => code.textContent!) })));
			expect(found).toHaveLength(5);
			for (const one of found) expect(one.drawn).toEqual(one.named.map((name) => baseSet.find((icon) => icon.name === name)!.d));
		} finally {
			await page.close();
		}
	}, 60000);

	it('leaves the name of an icon button to Accessibility, which tells it, and links there', async () => {
		const page = await read('iconography');
		try {
			expect(await links(page)).toEqual(['foundations/accessibility', 'foundations/statuses', 'foundations/states']);
			expect(await textOf(page)).not.toContain('Botón solo de icono: siempre');
		} finally {
			await page.close();
		}
		await says('accessibility', 'Botón solo de icono: siempre con aria-label', 'Icono decorativo: aria-hidden.', `Todo lo que se toca mide ${plain(tokens.size.touchMin)} px como mínimo`);
	}, 120000);
});

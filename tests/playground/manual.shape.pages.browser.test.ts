import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { baseSet } from './manual/icons/icons';
import { breakpoints, modes, motionRows, proximity, radii, steps, tokens, type Mode } from './manual/foundations/foundations';

afterAll(closeHarness);

const plain = (value: string) => value.replace('px', '');

const titles = { space: 'Space', layout: 'Layout', radius: 'Radius', motion: 'Motion', iconography: 'Iconography', statuses: 'Statuses' };

describe('the frame of the shape and motion pages (TELAR-280)', () => {
	for (const [path, title] of Object.entries(titles)) {
		it(`${path} has its crumb, its title and its sections in "En esta página"`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 1440, height: 900, theme: 'light' });
			try {
				expect((await page.raw.textContent('[data-crumb]', { timeout: 5000 }))!.trim()).toBe(`Foundations / ${title}`);
				expect(await page.raw.textContent('main h1')).toBe(title);
				// The families and the moments of Motion are told under their section, so "En esta página" lists them too
				const headings = await page.raw.$$eval('main section > :is(h2, h3)', (nodes) => nodes.filter((node) => !node.closest('[data-example]')).map((node) => node.textContent!.trim()));
				expect(await page.raw.$$eval('aside.toc a', (nodes) => nodes.map((node) => node.textContent!.trim()))).toEqual(headings);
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

describe('the distances of Space (TELAR-280)', () => {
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
	}, 120000);
});

describe('the breakpoints of Layout (TELAR-280)', () => {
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
});

describe('the movement of Motion (TELAR-280)', () => {
	const product = motionRows(tokens, 'product');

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

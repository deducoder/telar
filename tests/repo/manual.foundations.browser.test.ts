import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { breakpoints, modes, nested, proximity, radii, scales, sizeOf, steps, tokens, voices, type Mode } from './playground/manual/foundations/foundations';

afterAll(closeHarness);

const read = (path: string, mode: Mode, width = 1440, height = 900) => openManual(`foundations/${path}`, { width, height, theme: mode });
const fits = (page: Awaited<ReturnType<typeof read>>) => page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`;

describe('Typography', () => {
	for (const mode of modes) {
		it(`shows the three voices with their token and the stack they hold, and a sample of each in light and in dark, opened in ${mode}`, async () => {
			const page = await read('typography', mode);
			try {
				expect(await page.raw.textContent('h1')).toBe('Typography');
				const rows = await page.raw.$$eval('tr[data-font]', (nodes) => nodes.map((row) => ({ token: (row as HTMLElement).dataset.font!, value: row.querySelector('[data-value]')!.getAttribute('data-value')!, shown: row.querySelector('[data-value]')!.textContent! })));
				expect(rows.map((row) => row.token)).toEqual(['--font-title', '--font-text', '--font-mono']);
				for (const [index, voice] of voices(tokens).entries()) {
					expect(rows[index].value).toBe(voice.value);
					expect(rows[index].shown).toBe(voice.value);
				}
				// Both themes are on the page whatever the one it is open in
				const panels = await page.raw.$$eval('[data-example="families"][data-panel]', (nodes) => nodes.map((node) => ({ mode: (node as HTMLElement).dataset.panel!, background: getComputedStyle(node).backgroundColor, samples: [...node.querySelectorAll('.aa')].map((sample) => getComputedStyle(sample).fontFamily) })));
				expect(panels.map((panel) => panel.mode)).toEqual(['light', 'dark']);
				expect(panels[0].background).toBe(rgb('#f9f4ee'));
				expect(panels[1].background).toBe(rgb('#141210'));
				// The sample is set in the very font the token holds
				for (const panel of panels) expect(panel.samples.map((family) => family.replace(/"/g, ''))).toEqual(voices(tokens).map((voice) => voice.value.replace(/"/g, '')));
				expect(await fits(page)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('says each fragment of the languages with its lang attribute, in light and in dark', async () => {
		const page = await read('typography', 'light');
		try {
			const langs = await page.raw.$$eval('[data-example="languages"][data-panel] [lang]', (nodes) => nodes.map((node) => [(node.closest('[data-panel]') as HTMLElement).dataset.panel, node.getAttribute('lang')]));
			expect(langs).toEqual([['light', 'es'], ['light', 'en'], ['light', 'tzo'], ['dark', 'es'], ['dark', 'en'], ['dark', 'tzo']]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('does not scroll sideways at 390', async () => {
		const page = await read('typography', 'dark', 390, 844);
		try {
			expect(await fits(page)).toBe(true);
			expect(await page.raw.locator('[data-example="families"][data-panel]').count()).toBe(2);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('Type scale', () => {
	const styles = scales(tokens).flatMap((scale) => scale.styles);

	it('lists every style of the three scales with its size, and sets its sample in exactly that size, weight and font', async () => {
		const page = await read('type-scale', 'light');
		try {
			expect(await page.raw.textContent('h1')).toBe('Type scale');
			const rows = await page.raw.$$eval('tr[data-style]', (nodes) =>
				nodes.map((row) => {
					const sample = row.querySelector('.sample') as HTMLElement;
					const live = getComputedStyle(sample);
					return { name: (row as HTMLElement).dataset.style!, size: row.querySelector('[data-size]')!.textContent!.trim(), fontSize: live.fontSize, lineHeight: live.lineHeight, weight: live.fontWeight, family: live.fontFamily };
				})
			);
			expect(rows.map((row) => row.name)).toEqual(styles.map((one) => one.name));
			for (const [index, one] of styles.entries()) {
				expect(rows[index].size, one.name).toBe(sizeOf(one));
				expect(rows[index].fontSize, one.name).toBe(one.fontSize);
				expect(rows[index].lineHeight, one.name).toBe(one.lineHeight);
				expect(rows[index].weight, one.name).toBe(String(one.fontWeight));
			}
			// Nothing is under the minimum the tokens ask for
			for (const row of rows) expect(parseFloat(row.fontSize)).toBeGreaterThanOrEqual(parseFloat(tokens.type.minSize));
			expect(rows.find((row) => row.name === 'screen-title')!.family).toContain('IBM Plex Serif');
			expect(rows.find((row) => row.name === 'text')!.family).toContain('IBM Plex Sans');
			expect(rows.find((row) => row.name === 'code')!.family).toContain('IBM Plex Mono');
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows the interface scale in light and in dark with the text color of each, whatever the theme the page is open in', async () => {
		const page = await read('type-scale', 'dark');
		try {
			const panels = await page.raw.$$eval('[data-example="both-modes"][data-panel]', (nodes) => nodes.map((node) => ({ mode: (node as HTMLElement).dataset.panel!, color: getComputedStyle(node.querySelector('.sample')!).color, styles: [...node.querySelectorAll('.sample')].map((sample) => (sample as HTMLElement).dataset.style!) })));
			expect(panels.map((panel) => panel.mode)).toEqual(['light', 'dark']);
			expect(panels[0].color).toBe(rgb('#141210'));
			expect(panels[1].color).toBe(rgb('#f9f4ee'));
			expect(panels[0].styles).toEqual(['screen-title', 'section-title', 'text', 'caption', 'figure', 'title', 'body']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('takes the phone size of the editorial scale at 390, and does not scroll sideways', async () => {
		const page = await read('type-scale', 'light', 390, 844);
		try {
			const display = await page.raw.$eval('tr[data-style="display"] .sample', (node) => [getComputedStyle(node).fontSize, getComputedStyle(node).lineHeight]);
			expect(display).toEqual(['44px', '48px']);
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
		const wide = await read('type-scale', 'light');
		try {
			expect(await wide.raw.$eval('tr[data-style="display"] .sample', (node) => getComputedStyle(node).fontSize)).toBe('72px');
		} finally {
			await wide.close();
		}
	}, 60000);
});

describe('Space', () => {
	/** What the stylesheet of the page says a `var(--space-N)` is, read in the page with a probe of its own. */
	const live = (page: Awaited<ReturnType<typeof read>>) =>
		page.raw.evaluate((names) => {
			const probe = document.createElement('i');
			document.querySelector('.telar')!.append(probe);
			const out: Record<string, string> = {};
			for (const name of names) {
				probe.style.width = `var(--${name})`;
				out[name] = getComputedStyle(probe).width;
			}
			probe.remove();
			return out;
		}, steps(tokens).map((one) => one.name));

	for (const mode of modes) {
		it(`lists every step with its token, its value and a bar of exactly that width, with the value the live token has, opened in ${mode}`, async () => {
			const page = await read('space', mode);
			try {
				expect(await page.raw.textContent('h1')).toBe('Space');
				const rows = await page.raw.$$eval('tr[data-space]', (nodes) => nodes.map((row) => ({ name: (row as HTMLElement).dataset.space!, token: row.querySelector('code')!.textContent!, value: row.querySelector('[data-value]')!.textContent!.trim(), bar: getComputedStyle(row.querySelector('.bar')!).width })));
				const wanted = steps(tokens);
				expect(rows.map((row) => row.name)).toEqual(wanted.map((one) => one.name));
				const css = await live(page);
				for (const [index, one] of wanted.entries()) {
					expect(rows[index].token).toBe(`--${one.name}`);
					expect(rows[index].value).toBe(one.value);
					expect(rows[index].bar, one.name).toBe(one.value);
					expect(css[one.name], one.name).toBe(one.value);
				}
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('draws the group and the field of the product in light and in dark, spaced with the steps the canvas names', async () => {
		const page = await read('space', 'light');
		try {
			const found = await page.raw.$$eval('[data-example][data-panel]', (nodes) =>
				nodes.map((node) => ({ example: (node as HTMLElement).dataset.example!, mode: (node as HTMLElement).dataset.panel!, gap: getComputedStyle(node.querySelector('.group, .field')!).gap, background: getComputedStyle(node).backgroundColor }))
			);
			expect(found.map((one) => [one.example, one.mode])).toEqual([['group', 'light'], ['group', 'dark'], ['field', 'light'], ['field', 'dark']]);
			const eight = steps(tokens).find((one) => one.name === 'space-2')!.value;
			for (const one of found) expect(one.gap).toBe(eight);
			expect(found[0].background).not.toBe(found[1].background);
		} finally {
			await page.close();
		}
	}, 60000);

	it('does not scroll sideways at 390, and its table scrolls inside the page', async () => {
		const page = await read('space', 'dark', 390, 844);
		try {
			expect(await fits(page)).toBe(true);
			expect(await page.raw.locator('.scroll').count()).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('Radius', () => {
	const corner = (name: string) => `getComputedStyle(${name}).borderTopLeftRadius`;

	it('draws the five radii and the bleed in light and in dark, each with the radius of its token and its number and name', async () => {
		const page = await read('radius', 'light');
		try {
			expect(await page.raw.textContent('h1')).toBe('Radius');
			const panels = await page.raw.$$eval('[data-example="five"][data-panel]', (nodes) =>
				nodes.map((node) => ({ mode: (node as HTMLElement).dataset.panel!, tiles: [...node.querySelectorAll('[data-radius]')].map((tile) => ({ name: (tile as HTMLElement).dataset.radius!, radius: getComputedStyle(tile).borderTopLeftRadius, text: tile.textContent!.replace(/\s+/g, ' ').trim() })) }))
			);
			expect(panels.map((panel) => panel.mode)).toEqual(['light', 'dark']);
			for (const panel of panels) {
				expect(panel.tiles.map((tile) => tile.name)).toEqual([...radii(tokens).map((one) => one.name), 'bleed']);
				for (const one of radii(tokens)) {
					const tile = panel.tiles.find((found) => found.name === one.name)!;
					expect(tile.radius, one.name).toBe(one.value);
					expect(tile.text).toContain(`${one.px} · ${one.short}`);
				}
				expect(panel.tiles.at(-1)).toMatchObject({ radius: '0px' });
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('lists every radius with its token, its value and the live value of that token', async () => {
		const page = await read('radius', 'dark');
		try {
			const rows = await page.raw.$$eval('tr[data-radius]', (nodes) => nodes.map((row) => ({ name: (row as HTMLElement).dataset.radius!, token: row.querySelector('code')!.textContent!, value: row.querySelector('[data-value]')!.textContent!.trim() })));
			expect(rows.map((row) => row.name)).toEqual(radii(tokens).map((one) => one.name));
			const live = await page.raw.evaluate((names) => {
				const probe = document.createElement('i');
				document.querySelector('.telar')!.append(probe);
				const out: Record<string, string> = {};
				for (const name of names) {
					probe.style.borderTopLeftRadius = `var(--${name})`;
					probe.style.width = '2000px';
					probe.style.height = '2000px';
					out[name] = getComputedStyle(probe).borderTopLeftRadius;
				}
				probe.remove();
				return out;
			}, rows.map((row) => row.name));
			for (const one of radii(tokens)) {
				const row = rows.find((found) => found.name === one.name)!;
				expect(row.token).toBe(`--${one.name}`);
				expect(row.value).toBe(String(one.px));
				expect(live[one.name]).toBe(one.value);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('nests a piece in another with the radius outside minus the margin, in both themes', async () => {
		const page = await read('radius', 'light');
		try {
			const found = await page.raw.$$eval('[data-example="nesting"][data-panel] [data-outer]', (nodes) =>
				nodes.map((node) => {
					const inner = node.querySelector('[data-inner]')!;
					return { mode: (node.closest('[data-panel]') as HTMLElement).dataset.panel!, outer: parseFloat(getComputedStyle(node).borderTopLeftRadius), inner: parseFloat(getComputedStyle(inner).borderTopLeftRadius), margin: parseFloat(getComputedStyle(node).paddingTop), asked: (node as HTMLElement).dataset.outer! };
				})
			);
			expect(found.map((one) => one.mode)).toEqual(['light', 'light', 'light', 'dark', 'dark', 'dark']);
			for (const one of found) {
				const expected = nested(tokens, one.asked, one.margin);
				expect(one.inner, `${one.mode} ${one.asked} ${one.margin}`).toBe(expected.px);
			}
			// 28 - 6 = 22 and 16 - 8 = 8 run parallel; 28 - 16 = 12 is not in the scale and takes 16
			expect(found.slice(0, 3).map((one) => [one.outer, one.margin, one.inner])).toEqual([[28, 6, 22], [16, 8, 8], [28, 16, 16]]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('does not scroll sideways at 390', async () => {
		const page = await read('radius', 'dark', 390, 844);
		try {
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('Layout', () => {
	it('lists the three breakpoints with their width, columns, margin, gutter, container and section jump', async () => {
		const page = await read('layout', 'light');
		try {
			expect(await page.raw.textContent('h1')).toBe('Layout');
			const rows = await page.raw.$$eval('tr[data-breakpoint]', (nodes) => nodes.map((row) => ({ name: (row as HTMLElement).dataset.breakpoint!, cells: [...row.querySelectorAll('td')].map((cell) => cell.textContent!.trim()) })));
			expect(rows.map((row) => row.name)).toEqual(['mobile', 'tablet', 'desktop']);
			for (const [index, one] of breakpoints(tokens).entries()) {
				expect(rows[index].cells.slice(1, 6), one.name).toEqual([one.range, String(one.columns), String(one.margin), String(one.gutter), one.container ? String(one.container) : 'Todo el ancho']);
				expect(rows[index].cells[6]).toBe(String(one.section));
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the grid of each breakpoint in light and in dark with the columns, the margin and the gutter of the tokens, at their real size', async () => {
		const page = await read('layout', 'dark');
		try {
			const grids = await page.raw.$$eval('[data-example="grids"][data-panel] [data-grid]', (nodes) =>
				nodes.map((node) => {
					const columns = node.querySelector('.columns') as HTMLElement;
					const live = getComputedStyle(columns);
					const frame = node.querySelector('.canvas') as HTMLElement;
					return { mode: (node.closest('[data-panel]') as HTMLElement).dataset.panel!, name: (node as HTMLElement).dataset.grid!, count: columns.children.length, gap: live.columnGap, side: getComputedStyle(frame).paddingLeft, width: columns.offsetWidth, frame: frame.offsetWidth, cards: [...node.querySelectorAll('.card')].length };
				})
			);
			expect(grids.map((one) => [one.mode, one.name])).toEqual(['light', 'dark'].flatMap((mode) => ['mobile', 'tablet', 'desktop'].map((name) => [mode, name])));
			const all = breakpoints(tokens);
			for (const one of grids) {
				const wanted = all.find((found) => found.name === one.name)!;
				expect(one.count, one.name).toBe(wanted.columns);
				expect(one.gap, one.name).toBe(`${wanted.gutter}px`);
				// The container of the desktop is 1200 inside 1440; the other two use the width of the screen less their margins
				expect(one.width, one.name).toBe(wanted.container ?? one.frame - 2 * wanted.margin);
			}
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	for (const [width, expected] of [[1440, 'desktop'], [390, 'mobile']] as const) {
		it(`shows the jumps of proximity with the values of the tokens and the one between sections of its width: ${expected} at ${width}`, async () => {
			const page = await read('layout', 'light', width, 900);
			try {
				const jumps = await page.raw.$$eval('[data-example="proximity"][data-panel="light"] [data-jump]', (nodes) => nodes.map((node) => [(node as HTMLElement).dataset.jump!, getComputedStyle(node).rowGap]));
				const wanted = proximity(tokens);
				expect(jumps).toEqual([['inside', `${wanted.inside}px`], ['between', `${wanted.between}px`], ['groups', `${wanted.groups}px`], ['sections', `${wanted.sections[expected]}px`], ['titleToContent', `${wanted.titleToContent}px`]]);
				expect(await page.raw.locator('[data-example="proximity"][data-panel="dark"]').count()).toBe(1);
				expect(await fits(page)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('aligns to the left edge by default and centers only a whole block that is alone on its axis, in both themes', async () => {
		const page = await read('layout', 'light');
		try {
			const found = await page.raw.$$eval('[data-example="alignment"][data-panel]', (nodes) => nodes.map((node) => ({ mode: (node as HTMLElement).dataset.panel!, left: getComputedStyle(node.querySelector('[data-align="left"]')!).textAlign, center: getComputedStyle(node.querySelector('[data-align="center"]')!).textAlign })));
			expect(found).toEqual([{ mode: 'light', left: 'start', center: 'center' }, { mode: 'dark', left: 'start', center: 'center' }]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('does not scroll sideways at 390, with the grids scaled inside their panel', async () => {
		const page = await read('layout', 'dark', 390, 844);
		try {
			expect(await fits(page)).toBe(true);
			const widths = await page.raw.$$eval('[data-example="grids"][data-panel] .scaled', (nodes) => nodes.map((node) => node.getBoundingClientRect().width <= (node.closest('[data-panel]') as HTMLElement).getBoundingClientRect().width));
			expect(widths).toHaveLength(6);
			expect(widths.every(Boolean)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { breakpoints, curves, durations, milliseconds, motionFamilies, motionMoments, piecesWith, reduced, motionRows, modes, nested, radii, scales, sizeOf, steps, tokens, voices, type Mode } from './playground/manual/foundations/foundations';

afterAll(closeHarness);

const read = (path: string, mode: Mode, width = 1440, height = 900) => openManual(`foundations/${path}`, { width, height, theme: mode });
const fits = (page: Awaited<ReturnType<typeof read>>) => page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const surfaces: Record<Mode, string> = { light: '#f9f4ee', dark: '#141210' };
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`;

describe('Typography', () => {
	for (const mode of modes) {
		it(`shows the three voices with their token and the stack they hold, and a sample of each, opened in ${mode}`, async () => {
			const page = await read('typography', mode);
			try {
				expect(await page.raw.textContent('h1')).toBe('Typography');
				const cards = await page.raw.$$eval('article[data-font]', (nodes) =>
					nodes.map((node) => ({
						token: (node as HTMLElement).dataset.font!,
						value: node.querySelector('[data-value]')!.getAttribute('data-value')!,
						shown: node.querySelector('[data-value]')!.textContent!,
						family: getComputedStyle(node.querySelector('.aa')!).fontFamily.replace(/"/g, ''),
						color: getComputedStyle(node.querySelector('.aa')!).color
					}))
				);
				expect(cards.map((card) => card.token)).toEqual(['--font-title', '--font-text', '--font-mono']);
				for (const [index, voice] of voices(tokens).entries()) {
					expect(cards[index].value).toBe(voice.value);
					expect(cards[index].shown).toBe(voice.value);
					// The sample is set in the very font the token holds
					expect(cards[index].family).toBe(voice.value.replace(/"/g, ''));
					// It is there once, in the theme the page is open in: the text of a theme is the surface of the other
					expect(cards[index].color).toBe(rgb(surfaces[mode === 'light' ? 'dark' : 'light']));
				}
				expect(await page.raw.$eval('.telar', (node) => getComputedStyle(node).backgroundColor)).toBe(rgb(surfaces[mode]));
				expect(await fits(page)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	for (const mode of modes) {
		it(`says each fragment of the languages with its lang attribute, opened in ${mode}`, async () => {
			const page = await read('typography', mode);
			try {
				const langs = await page.raw.$$eval('[data-example="languages"][data-panel] [lang]', (nodes) => nodes.map((node) => [(node.closest('[data-panel]') as HTMLElement).dataset.panel, node.getAttribute('lang')]));
				expect(langs).toEqual([[mode, 'es'], [mode, 'en'], [mode, 'tzo']]);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	for (const mode of modes) {
		it(`does not scroll sideways at 390, opened in ${mode}`, async () => {
			const page = await read('typography', mode, 390, 844);
			try {
				expect(await fits(page)).toBe(true);
				expect(await page.raw.locator('article[data-font] .aa').count()).toBe(3);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

describe('Type scale', () => {
	const styles = scales(tokens).flatMap((scale) => scale.styles);

	it('lists every style of the three scales with its size, and sets its sample in exactly that size, weight and font', async () => {
		const page = await read('type-scale', 'light');
		try {
			expect(await page.raw.textContent('h1')).toBe('Type scale');
			const rows = await page.raw.$$eval('article[data-style]', (nodes) =>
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

	for (const mode of modes) {
		it(`shows the interface scale with the text color of the theme, opened in ${mode}`, async () => {
			const page = await read('type-scale', mode);
			try {
				const panels = await page.raw.$$eval('[data-example="themes"][data-panel]', (nodes) => nodes.map((node) => ({ mode: (node as HTMLElement).dataset.panel!, color: getComputedStyle(node.querySelector('.sample')!).color, styles: [...node.querySelectorAll('.sample')].map((sample) => (sample as HTMLElement).dataset.style!) })));
				expect(panels.map((panel) => panel.mode)).toEqual([mode]);
				// The text of a theme is the surface of the other
				expect(panels[0].color).toBe(rgb(surfaces[mode === 'light' ? 'dark' : 'light']));
				expect(panels[0].styles).toEqual(['screen-title', 'section-title', 'text', 'caption', 'figure', 'title', 'body']);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('takes the phone size of the editorial scale at 390, and does not scroll sideways', async () => {
		const page = await read('type-scale', 'light', 390, 844);
		try {
			const display = await page.raw.$eval('article[data-style="display"] .sample', (node) => [getComputedStyle(node).fontSize, getComputedStyle(node).lineHeight]);
			expect(display).toEqual(['44px', '48px']);
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
		const wide = await read('type-scale', 'light');
		try {
			expect(await wide.raw.$eval('article[data-style="display"] .sample', (node) => getComputedStyle(node).fontSize)).toBe('72px');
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
				const rows = await page.raw.$$eval('li[data-space]', (nodes) => nodes.map((row) => ({ name: (row as HTMLElement).dataset.space!, token: row.querySelector('code')!.textContent!, value: row.querySelector('[data-value]')!.textContent!.trim(), bar: getComputedStyle(row.querySelector('.bar')!).width })));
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

	for (const mode of modes) {
		it(`draws the group and the field of the product, spaced with the steps the canvas names, opened in ${mode}`, async () => {
			const page = await read('space', mode);
			try {
				const found = await page.raw.$$eval('[data-example][data-panel]', (nodes) =>
					nodes.map((node) => ({ example: (node as HTMLElement).dataset.example!, mode: (node as HTMLElement).dataset.panel!, gap: getComputedStyle(node.querySelector('.group, .field')!).gap, background: getComputedStyle(node).backgroundColor }))
				);
				expect(found.map((one) => [one.example, one.mode])).toEqual([['group', mode], ['field', mode]]);
				const eight = steps(tokens).find((one) => one.name === 'space-2')!.value;
				for (const one of found) expect(one.gap).toBe(eight);
				const second = mode === 'light' ? 'dark' : 'light';
				const again = await read('space', second);
				try {
					expect(found[0].background).not.toBe(await again.raw.$eval(`[data-example="group"][data-panel="${second}"]`, (node) => getComputedStyle(node).backgroundColor));
				} finally {
					await again.close();
				}
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('does not scroll sideways at 390', async () => {
		const page = await read('space', 'dark', 390, 844);
		try {
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('Radius', () => {
	const corner = (name: string) => `getComputedStyle(${name}).borderTopLeftRadius`;

	it('lists every radius with its token, its value and the live value of that token', async () => {
		const page = await read('radius', 'dark');
		try {
			const rows = await page.raw.$$eval('article[data-radius]', (nodes) => nodes.map((row) => ({ name: (row as HTMLElement).dataset.radius!, token: row.querySelector('code')!.textContent!, value: row.querySelector('[data-value]')!.textContent!.trim() })));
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

	for (const mode of modes) {
		it(`nests a piece in another with the radius outside minus the margin, opened in ${mode}`, async () => {
			const page = await read('radius', mode);
			try {
				const found = await page.raw.$$eval('[data-example="nesting"][data-panel] [data-outer]', (nodes) =>
					nodes.map((node) => {
						const inner = node.querySelector('[data-inner]')!;
						return { mode: (node.closest('[data-panel]') as HTMLElement).dataset.panel!, outer: parseFloat(getComputedStyle(node).borderTopLeftRadius), inner: parseFloat(getComputedStyle(inner).borderTopLeftRadius), margin: parseFloat(getComputedStyle(node).paddingTop), asked: (node as HTMLElement).dataset.outer! };
					})
				);
				expect(found.map((one) => one.mode)).toEqual([mode, mode, mode]);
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
	}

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
			const rows = await page.raw.$$eval('article[data-breakpoint]', (nodes) => nodes.map((card) => ({ name: (card as HTMLElement).dataset.breakpoint!, cells: [...card.querySelectorAll('.name, .range, dd')].map((cell) => cell.textContent!.trim()) })));
			expect(rows.map((row) => row.name)).toEqual(['mobile', 'tablet', 'desktop']);
			for (const [index, one] of breakpoints(tokens).entries()) {
				expect(rows[index].cells.slice(1, 6), one.name).toEqual([one.range, String(one.columns), String(one.margin), String(one.gutter), one.container ? String(one.container) : 'Todo el ancho']);
				expect(rows[index].cells[6]).toBe(String(one.section));
			}
		} finally {
			await page.close();
		}
	}, 60000);

	for (const mode of modes) {
		it(`draws the grid of each breakpoint with the columns, the margin and the gutter of the tokens, at their real size, opened in ${mode}`, async () => {
			const page = await read('layout', mode);
			try {
				const grids = await page.raw.$$eval('[data-example="grids"][data-panel] [data-grid]', (nodes) =>
					nodes.map((node) => {
						const columns = node.querySelector('.columns') as HTMLElement;
						const live = getComputedStyle(columns);
						const frame = node.querySelector('.canvas') as HTMLElement;
						return { mode: (node.closest('[data-panel]') as HTMLElement).dataset.panel!, name: (node as HTMLElement).dataset.grid!, count: columns.children.length, gap: live.columnGap, side: getComputedStyle(frame).paddingLeft, width: columns.offsetWidth, frame: frame.offsetWidth, cards: [...node.querySelectorAll('.card')].length };
					})
				);
				expect(grids.map((one) => [one.mode, one.name])).toEqual(['mobile', 'tablet', 'desktop'].map((name) => [mode, name]));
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
	}

	describe('In action', () => {
		const screen = (page: Awaited<ReturnType<typeof read>>, mode: Mode) => page.raw.locator(`[data-example="in-action"][data-panel="${mode}"] .vp`);
		const pick = (page: Awaited<ReturnType<typeof read>>, name: string) => page.raw.locator('[data-in-action] .t-pill', { hasText: new RegExp(`^${name}$`) }).click();

		for (const mode of modes) {
			it(`has its section, with the widths of the canvas as pills, and draws its screen at 360, opened in ${mode}`, async () => {
				const page = await read('layout', mode);
				try {
					expect(await page.raw.locator('h2', { hasText: /^In action$/ }).count()).toBe(1);
					expect(await page.raw.locator('[data-in-action] .t-pill').evaluateAll((all) => all.map((one) => one.textContent))).toEqual(['360', '600', '768', '1024', 'Columns', 'Baseline 4']);
					expect(await page.raw.locator('[data-example="in-action"][data-panel]').evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.panel))).toEqual([mode]);
					expect((await page.rect(`[data-example="in-action"][data-panel="${mode}"] .vp`)).width).toBeGreaterThan(0);
					expect(await screen(page, mode).evaluate((one) => (one as HTMLElement).offsetWidth)).toBe(360);
					expect(await screen(page, mode).locator('.lcols i:visible').count()).toBe(4);
					expect(await screen(page, mode).locator('.ltab').isVisible()).toBe(true);
					expect(await screen(page, mode).locator('.ltop').isVisible()).toBe(false);
					expect(await page.raw.locator('[data-in-action] .read').textContent()).toBe('360 px · Mobile · 4 columnas · margen 16 · medianil 16 · secciones 40 · pestañas abajo');
					expect(await fits(page)).toBe(true);
				} finally {
					await page.close();
				}
			}, 60000);
		}

		for (const [width, name, columns, margin, gutter, section, nav] of [[600, 'Tablet', 8, 32, 24, 48, 'pestañas abajo'], [768, 'Tablet', 8, 32, 24, 48, 'pestañas abajo'], [1024, 'Desktop', 12, 48, 24, 64, 'barra superior']] as const) {
			for (const mode of modes) {
				it(`reacts to its own width at ${width}: ${columns} columns, margin ${margin}, gutter ${gutter}, sections ${section} and ${nav}, from the tokens, opened in ${mode}`, async () => {
					const page = await read('layout', mode);
					try {
						await pick(page, String(width));
						expect(await page.raw.locator('[data-in-action] .read').textContent()).toBe(`${width} px · ${name} · ${columns} columnas · margen ${margin} · medianil ${gutter} · secciones ${section} · ${nav}`);
						const frame = screen(page, mode);
						expect(await frame.evaluate((one) => (one as HTMLElement).offsetWidth)).toBe(width);
						expect(await frame.locator('.lcols i:visible').count()).toBe(columns);
						const live = await frame.locator('.lg').evaluate((one) => ({ gap: getComputedStyle(one).columnGap, rows: getComputedStyle(one).rowGap, side: getComputedStyle(one).paddingLeft }));
						expect(live).toEqual({ gap: `${gutter}px`, rows: `${section}px`, side: `${margin}px` });
						expect(await frame.locator('.ltop').isVisible()).toBe(width >= 1024);
						expect(await frame.locator('.ltab').isVisible()).toBe(width < 1024);
					} finally {
						await page.close();
					}
				}, 60000);
			}
		}

		for (const mode of modes) {
			it(`draws the whole outline of its screen inside its box at every width, where the frame that shrinks it cuts nothing, opened in ${mode}`, async () => {
				const page = await read('layout', mode, 390, 844);
				try {
					for (const width of ['360', '600', '768', '1024']) {
						await pick(page, width);
						const drawn = await screen(page, mode).evaluate((one) => {
							const probe = one.appendChild(document.createElement('i'));
							probe.style.color = 'var(--line)';
							const line = getComputedStyle(probe).color;
							probe.remove();
							const { outlineStyle, outlineWidth, outlineOffset, outlineColor, boxShadow } = getComputedStyle(one);
							return { outline: [outlineStyle, outlineWidth, outlineOffset], isLine: outlineColor === line, outside: boxShadow };
						});
						expect(drawn, width).toEqual({ outline: ['solid', '1px', '-1px'], isLine: true, outside: 'none' });
					}
				} finally {
					await page.close();
				}
			}, 60000);
		}

		it('shows and hides the columns and the baseline with their pills, and does not scroll sideways at 390', async () => {
			const page = await read('layout', 'light', 390, 844);
			try {
				await pick(page, 'Columns');
				expect(await screen(page, 'light').locator('.lcols').isVisible()).toBe(false);
				await pick(page, 'Columns');
				expect(await screen(page, 'light').locator('.lcols').isVisible()).toBe(true);
				await pick(page, 'Baseline 4');
				expect(await screen(page, 'light').getAttribute('data-base')).toBe('true');
				await pick(page, '1024');
				expect(await fits(page)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	});

	for (const mode of modes) {
		it(`aligns to the left edge by default and centers only a whole block that is alone on its axis, opened in ${mode}`, async () => {
			const page = await read('layout', mode);
			try {
				const found = await page.raw.$$eval('[data-example="alignment"][data-panel]', (nodes) => nodes.map((node) => ({ mode: (node as HTMLElement).dataset.panel!, left: getComputedStyle(node.querySelector('[data-align="left"]')!).textAlign, center: getComputedStyle(node.querySelector('[data-align="center"]')!).textAlign })));
				expect(found).toEqual([{ mode, left: 'start', center: 'center' }]);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	for (const mode of modes) {
		it(`does not scroll sideways at 390, with the grids scaled inside their panel, opened in ${mode}`, async () => {
			const page = await read('layout', mode, 390, 844);
			try {
				expect(await fits(page)).toBe(true);
				const widths = await page.raw.$$eval('[data-example="grids"][data-panel] .scaled', (nodes) => nodes.map((node) => node.getBoundingClientRect().width <= (node.closest('[data-panel]') as HTMLElement).getBoundingClientRect().width));
				expect(widths).toHaveLength(3);
				expect(widths.every(Boolean)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

describe('Motion', () => {
	const numbers = (text: string) => (text.replace(/[\d.]+%/g, '').match(/-?\d*\.?\d+/g) ?? []).map(Number);
	const same = (a: string, b: string) => {
		const [first, second] = [numbers(a), numbers(b)];
		return first.length === second.length && first.every((one, at) => Math.abs(one - second[at]) <= 0.006);
	};

	/** Presses Mover of one panel and stops every transition of its tracks at `at` of its duration, so the position is read and not waited for. */
	const play = (page: Awaited<ReturnType<typeof read>>, example: string, mode: Mode, ...ats: number[]) =>
		page.raw.evaluate(
			async ({ example, mode, ats }) => {
				const panel = document.querySelector(`[data-example="${example}"][data-panel="${mode}"]`)!;
				(panel.querySelector('button') as HTMLButtonElement).click();
				// The state is applied in microtasks and the style is flushed here, so the transition exists and is paused before a frame can finish it
				for (let turn = 0; turn < 3; turn++) await new Promise<void>((resolve) => queueMicrotask(resolve));
				panel.getBoundingClientRect();
				return [...panel.querySelectorAll<HTMLElement>('[data-track]')].map((row) => {
					const runner = row.querySelector('.runner') as HTMLElement;
					const made = runner.getAnimations().filter((one) => ['transform', 'opacity'].includes((one as CSSTransition).transitionProperty));
					const timing = made[0]?.effect?.getTiming();
					made.forEach((one) => one.pause());
					const travel = runner.offsetWidth;
					// Every moment asked for is set on the paused transition, so nothing depends on the clock
					const at = ats.map((moment) => {
						made.forEach((one) => (one.currentTime = Number(timing!.duration) * moment));
						return { fraction: new DOMMatrix(getComputedStyle(runner).transform).m41 / travel, opacity: Number(getComputedStyle(runner).opacity) };
					});
					return { name: row.dataset.track!, count: made.length, duration: Number(timing?.duration), easing: String(timing?.easing), at };
				});
			},
			{ example, mode, ats }
		);

	for (const mode of modes) {
		it(`moves the four curves with the duration of --motion-slide and the curve of each token, opened in ${mode}`, async () => {
			const page = await read('motion', mode);
			try {
				expect(await page.raw.textContent('h1')).toBe('Motion');
				const [half, end] = await play(page, 'curves', mode, 0.5, 1).then((rows) => [rows.map((one) => ({ ...one, ...one.at[0] })), rows.map((one) => ({ ...one, ...one.at[1] }))]);
				expect(half.map((one) => one.name)).toEqual(curves(tokens).map((one) => one.name));
				for (const one of half) {
					expect(one.count, one.name).toBe(1);
					expect(one.duration, one.name).toBe(milliseconds(durations(tokens).find((found) => found.name === 'motion-slide')!.value));
					expect(same(one.easing, curves(tokens).find((found) => found.name === one.name)!.value), `${mode} ${one.name} ${one.easing}`).toBe(true);
				}
				const at = Object.fromEntries(half.map((one) => [one.name, one.fraction]));
				// Entering brakes, leaving speeds up, and only the spring goes past where it lands
				expect(at['ease-out']).toBeGreaterThan(0.5);
				expect(at['ease-in']).toBeLessThan(0.5);
				expect(at.spring).toBeGreaterThan(1);
				expect(at.spring).toBeLessThan(1.05);
				for (const one of end) expect(one.fraction, `${mode} ${one.name}`).toBeCloseTo(1, 3);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('moves each duration of the states and the trips with its token', async () => {
		const page = await read('motion', 'dark');
		try {
			const found = await play(page, 'durations', 'dark', 0.5);
			expect(found.map((one) => [one.name, one.duration])).toEqual(durations(tokens).map((one) => [one.name, one.ms]));
			for (const one of found) expect(same(one.easing, curves(tokens)[0].value), one.name).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('presents the four patterns of the sheet, each with when to use it, and the rules that hold for all of them', async () => {
		const page = await read('motion', 'light');
		try {
			const patterns = await page.raw.$$eval('main [data-patterns] > li', (nodes) =>
				nodes.map((node) => ({ title: node.querySelector('b')!.textContent!.trim(), text: node.querySelector('span')!.textContent!.replace(/\s+/g, ' ').trim() }))
			);
			expect(patterns.map((one) => one.title)).toEqual(['Cambio de contenido', 'Texto en secuencia', 'Transformación de icono', 'Entrada y salida de una acción']);
			for (const one of patterns) expect(one.text, one.title).toMatch(/^Cuándo usarlo: /);
			const rules = await page.raw.$$eval('main section', (sections) =>
				[...(sections.find((one) => one.querySelector(':scope > h2')?.textContent === 'Patterns')?.querySelectorAll('[data-pattern-rules] > li') ?? [])].map((node) => ({
					title: node.querySelector(':scope > b')!.textContent!.trim(),
					text: node.querySelector(':scope > span')!.textContent!.replace(/\s+/g, ' ').trim()
				}))
			);
			expect(rules.map((one) => one.title)).toEqual(['Solo tras una acción', 'Sin bucle', 'Dos tiempos de entrada', 'Una pareja de iconos preparada', 'Un toque se atiende de inmediato']);
			const said = (title: string) => rules.find((one) => one.title === title)!.text;
			expect(said('Solo tras una acción')).toContain('persona');
			expect(said('Dos tiempos de entrada')).toContain('400 ms');
			expect(said('Una pareja de iconos preparada')).toContain('Material Symbols');
			expect(said('Una pareja de iconos preparada')).toContain('desvanecimiento');
			// The other rules of the page admit them: a pattern is the one wait of "todo arranca al mismo tiempo", and the icon the one path that is not transform or opacity.
			const principles = await page.raw.$$eval('main [data-principles] > li', (nodes) => Object.fromEntries(nodes.map((node) => [node.querySelector('b')!.textContent!, node.querySelector('span')!.textContent!])));
			expect(principles['Sin cruzar un borde que se mueve']).toContain('secuencia de un patrón');
			expect(principles['Solo transform y opacidad']).toContain('trazado de un icono');
			expect(Object.keys(principles)).toHaveLength(10);
		} finally {
			await page.close();
		}
	}, 60000);

	it('with reduced motion moves nothing, takes 120 ms and no bounce, and says so', async () => {
		const page = await openManual('foundations/motion', { width: 1440, height: 900, theme: 'light', reducedMotion: true });
		try {
			expect(await page.raw.locator('[data-reduced="true"]').count()).toBe(1);
			for (const example of ['curves', 'durations']) {
				const found = (await play(page, example, 'light', 1)).map((one) => ({ ...one, ...one.at[0] }));
				for (const one of found) {
					expect(one.duration, `${example} ${one.name}`).toBe(reduced(tokens).ms);
					expect(one.fraction, `${example} ${one.name}`).toBe(reduced(tokens).move);
					expect(same(one.easing, curves(tokens)[0].value), `${one.name} ${one.easing}`).toBe(true);
					// With no displacement the change is still seen: the track fades
					expect(one.opacity).toBeLessThan(1);
				}
			}
		} finally {
			await page.close();
		}
		const normal = await read('motion', 'light');
		try {
			expect(await normal.raw.locator('[data-reduced="false"]').count()).toBe(1);
		} finally {
			await normal.close();
		}
	}, 60000);

	it('lists every token of the product and the editorial group with its value, and nothing leaves a 390 screen', async () => {
		const page = await read('motion', 'light', 390, 844);
		try {
			const shown = await page.raw.$$eval('main [data-motion]', (rows) => rows.map((row) => [(row as HTMLElement).dataset.motion!, row.querySelector('[data-value]')!.textContent!.trim()]));
			const wanted = [...motionRows(tokens, 'product'), ...motionRows(tokens, 'editorial')].map((one) => [one.token, one.value]);
			// Each token is told once, next to its movement or on its card
			const byToken = (all: string[][]) => [...all].sort((a, b) => a[0].localeCompare(b[0]));
			expect(byToken(shown)).toEqual(byToken(wanted));
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('paints with what tokens.css says: the live duration and curve of every token are the ones of tokens.json', async () => {
		const page = await read('motion', 'light');
		try {
			const live = await page.raw.evaluate((names) => {
				const probe = document.createElement('i');
				document.querySelector('.telar')!.append(probe);
				const out: Record<string, string> = {};
				for (const name of names) {
					probe.style.transitionDuration = `var(--${name})`;
					probe.style.transitionTimingFunction = `var(--${name})`;
					out[name] = getComputedStyle(probe).transitionDuration + '|' + getComputedStyle(probe).transitionTimingFunction;
				}
				probe.remove();
				return out;
			}, [...durations(tokens), ...curves(tokens)].map((one) => one.name));
			for (const one of durations(tokens)) expect(numbers(live[one.name].split('|')[0])[0] * 1000).toBe(one.ms);
			for (const one of curves(tokens)) expect(same(live[one.name].split('|')[1], one.value), one.name).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('Motion families', () => {
	it('tells the five families in their order, each with what it is, its rules to enter and leave, its pieces and a live example', async () => {
		const page = await read('motion', 'light');
		try {
			const families = await page.raw.$$eval('main [data-family]', (nodes) =>
				nodes.map((node) => ({
					id: (node as HTMLElement).dataset.family!,
					title: node.querySelector('h3')!.textContent!.trim(),
					rules: node.querySelectorAll('[data-rules] > li').length,
					pieces: [...node.querySelectorAll('[data-pieces] tbody tr')].map((row) => row.querySelector('code')!.textContent!.trim()),
					example: (node.querySelector('[data-example]')?.children.length ?? 0) > 0
				}))
			);
			expect(families.map((one) => one.title)).toEqual(motionFamilies.map((one) => `${one.n} · ${one.name}`));
			for (const [i, one] of families.entries()) {
				expect(one.rules, one.title).toBe(motionFamilies[i].rules.length);
				expect(one.pieces, one.title).toEqual(motionFamilies[i].pieces.map((piece) => piece.piece));
				expect(one.example, one.title).toBe(true);
			}
			// Each example is the real piece of its family
			for (const [id, selector] of [['already-there', '.t-btn'], ['already-there', '.t-swatch'], ['appears', '.t-menu-trigger, [aria-haspopup="menu"]'], ['transforms', '.t-disc, details, [aria-expanded]'], ['points', '.t-seg'], ['waits', '.t-skel'], ['waits', '.t-spin']])
				expect(await page.raw.locator(`[data-family="${id}"] [data-example] :is(${selector})`).count(), `${id} ${selector}`).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the menu of Aparece whole, 8 px from its button', async () => {
		const page = await read('motion', 'light');
		try {
			await page.raw.locator('[data-family="appears"] [data-example] [aria-haspopup="menu"]').click();
			const travel = await page.raw.evaluate(() => {
				const wrap = document.querySelector<HTMLElement>('[data-family="appears"] .t-menu-wrap')!;
				const runs = wrap.getAnimations();
				runs.forEach((run) => run.pause());
				runs.forEach((run) => (run.currentTime = 0));
				const start = wrap.getBoundingClientRect().top;
				runs.forEach((run) => run.finish());
				return { count: runs.length, by: wrap.getBoundingClientRect().top - start };
			});
			expect(travel.count).toBeGreaterThan(0);
			expect(travel.by).toBeCloseTo(8, 0);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('Motion moments', () => {
	it('tells touch and drag after the families, each with its rules, the pieces that have it and a live example', async () => {
		const page = await read('motion', 'light');
		try {
			const order = await page.raw.$$eval('main h2', (nodes) => nodes.map((node) => node.textContent!.trim()));
			expect(order.slice(0, 2)).toEqual(['Families', 'Moments']);
			const moments = await page.raw.$$eval('main [data-moment]', (nodes) =>
				nodes.map((node) => ({
					title: node.querySelector('h3')!.textContent!.trim(),
					rules: node.querySelectorAll('[data-rules] > li').length,
					pieces: [...node.querySelectorAll('[data-moment-pieces] code')].map((one) => one.textContent!.trim())
				}))
			);
			expect(moments.map((one) => one.title)).toEqual(['A · Toque', 'B · Arrastre']);
			for (const [i, one] of moments.entries()) {
				expect(one.rules, one.title).toBe(motionMoments[i].rules.length);
				expect(one.pieces, one.title).toEqual(piecesWith(motionMoments[i].name).map((piece) => piece.piece));
			}
			expect(await page.raw.locator('[data-moment="touch"] [data-example] .t-btn').count()).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('makes room in the sortable list of the drag example while a row is dragged', async () => {
		const page = await read('motion', 'light');
		try {
			const rows = page.raw.locator('[data-moment="drag"] [data-example] .t-sort .it');
			await rows.nth(1).scrollIntoViewIfNeeded();
			const [one, two] = [await rows.nth(0).boundingBox(), await rows.nth(1).boundingBox()];
			const grip = (await rows.nth(0).locator('.t-grip').boundingBox())!;
			await page.raw.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
			await page.raw.mouse.down();
			await page.raw.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2 + (two!.y - one!.y) * 1.25, { steps: 12 });
			expect(await rows.nth(1).evaluate((row) => (row as HTMLElement).style.transform)).toMatch(/^translateY\(-\d+(\.\d+)?px\)$/);
			await page.raw.mouse.up();
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('Motion tokens that go away', () => {
	it('marks each token no piece uses as deprecated, with when it is removed, and no other', async () => {
		const page = await read('motion', 'light');
		try {
			const marked = await page.raw.$$eval('main [data-motion]', (rows) => rows.map((row) => [(row as HTMLElement).dataset.motion!, row.querySelector('[data-deprecated]')?.textContent?.trim() ?? '']));
			const gone = marked.filter(([, says]) => says);
			expect(gone.map(([name]) => name).sort()).toEqual(['--motion-carousel', '--motion-menu-in', '--motion-menu-out', '--motion-reveal', '--move-hero', '--move-menu']);
			for (const [name, says] of gone) expect(says, name).toMatch(/^Obsoleto: ninguna pieza lo usa y no tiene reemplazo; se quita en v0\.14\.0\.$/);
		} finally {
			await page.close();
		}
	}, 60000);
});


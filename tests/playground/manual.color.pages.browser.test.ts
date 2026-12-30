import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { accentRows, overprint, roleContrast, show, tokens, tone, type Mode } from './manual/color/color';

afterAll(closeHarness);

const titles = { 'brand-palette': 'Brand palette', 'ui-neutrals': 'UI neutrals', 'color-roles': 'Color roles', 'accent-palette': 'Accent palette' };

describe('the frame of the color pages (TELAR-278)', () => {
	for (const [path, title] of Object.entries(titles)) {
		it(`${path} is walked like a page of a component: its route, its title and "En esta página"`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 1440, height: 900, touch: false });
			try {
				expect((await page.raw.textContent('[data-crumb]'))!.trim()).toBe(`Foundations / ${title}`);
				expect(await page.raw.textContent('h1')).toBe(title);
				await page.raw.locator('aside').getByRole('link').first().waitFor();
				const listed = (await page.raw.locator('aside').getByRole('link').allTextContents()).map((one) => one.trim());
				expect(listed).toEqual((await page.raw.locator('main h2').allTextContents()).map((one) => one.trim()));
			} finally {
				await page.close();
			}
		}, 60000);

		it(`${path} gives every rule a short title and its explanation`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 390, height: 844, touch: true });
			try {
				const rules = await page.raw.$$eval('main .rules > li', (items) => items.map((item) => ({ title: item.querySelector(':scope > b')?.textContent?.trim() ?? '', text: item.querySelector(':scope > span')?.textContent?.trim() ?? '' })));
				expect(rules.length).toBeGreaterThanOrEqual(3);
				for (const rule of rules) {
					expect(rule.title.length, rule.text).toBeGreaterThan(0);
					expect(rule.title.length, rule.title).toBeLessThanOrEqual(45);
					expect(rule.text.length, rule.title).toBeGreaterThan(rule.title.length);
				}
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('shows a contrast as a short badge that still says, for who does not see it, whether it reaches the minimum', async () => {
		const page = await openManual('foundations/color-roles', { width: 390, height: 844, touch: true });
		try {
			const badge = await page.raw.$eval('[data-role="text"] [data-ratio][data-mode="light"]', (node) => ({
				seen: [...node.childNodes].filter((child) => !(child instanceof HTMLElement && child.matches('.t-vh'))).map((child) => child.textContent).join('').trim(),
				said: node.querySelector('.t-vh')!.textContent!.trim(),
				hidden: node.querySelector('.t-vh')!.getBoundingClientRect().width,
				round: getComputedStyle(node).borderTopLeftRadius
			}));
			expect(badge).toEqual({ seen: '✓ 17.1:1', said: 'cumple 4.5:1', hidden: 1, round: '999px' });
		} finally {
			await page.close();
		}
	}, 60000);
});

const rgbOf = (hex: string) => `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`;
const brandValue = (name: string) => String(tokens.color.brand.find((one) => one.name === name)!.value);

describe('the brand rule (TELAR-278)', () => {
	for (const mode of ['light', 'dark'] as Mode[]) {
		it(`shows each allowed pair as a card with its letters, its name and its contrast, two by two, opened in ${mode}`, async () => {
			const page = await openManual('foundations/brand-palette', { width: 390, height: 844, touch: true, theme: mode });
			try {
				const section = page.raw.locator('main section', { has: page.raw.locator('h2', { hasText: 'Overprint matrix' }) });
				const seen = await section.evaluate((node) => {
					// The line of the theme, read from a probe as the page paints it
					const probe = document.createElement('i');
					node.append(probe);
					probe.style.borderTop = '1px solid var(--line)';
					const line = getComputedStyle(probe).borderTopColor;
					probe.remove();
					const cards = [...node.querySelectorAll<HTMLElement>('[data-ground][data-text]')].map((card) => ({
						ground: card.dataset.ground!,
						text: card.dataset.text!,
						said: card.textContent!,
						painted: getComputedStyle(card).backgroundColor,
						word: getComputedStyle(card.querySelector('[data-part="word"]')!).color,
						border: getComputedStyle(card).borderTopColor,
						width: getComputedStyle(card).borderTopWidth
					}));
					// Each group is its heading and its cards, in order
					const groups = [...node.querySelectorAll<HTMLElement>('[data-group]')].map((group) => ({
						title: group.querySelector(':scope > .title')!.textContent!.trim(),
						pairs: [...group.querySelectorAll<HTMLElement>('[data-ground][data-text]')].map((card) => `${card.dataset.text} over ${card.dataset.ground}`),
						tops: [...group.querySelectorAll<HTMLElement>('[data-ground][data-text]')].map((card) => card.getBoundingClientRect().top),
						lefts: [...group.querySelectorAll<HTMLElement>('[data-ground][data-text]')].map((card) => card.getBoundingClientRect().left)
					}));
					return { line, cards, groups, drawn: node.querySelectorAll('[data-part="icon"], [data-part="figure"], svg').length, wide: document.documentElement.scrollWidth };
				});
				const allowed = overprint(tokens).filter((one) => one.allowed);
				expect(allowed).toHaveLength(8);
				expect(seen.cards.map((one) => `${one.text} over ${one.ground}`).sort()).toEqual(allowed.map((one) => `${one.text} over ${one.ground}`).sort());
				for (const one of seen.cards) {
					const name = `${one.text} over ${one.ground}`;
					expect(one.painted, name).toBe(rgbOf(brandValue(one.ground)));
					expect(one.word, name).toBe(rgbOf(brandValue(one.text)));
					expect(one.said, name).toContain('Aa');
					expect(one.said, name).toContain(`${show(allowed.find((pair) => pair.text === one.text && pair.ground === one.ground)!.ratio)} : 1`);
					// Every card is drawn with the line of the theme, so Papel shows in light and Tinta in dark
					expect([one.border, one.width], name).toEqual([seen.line, '1px']);
				}
				// Only letters: no star and no dot
				expect(seen.drawn).toBe(0);
				expect(seen.groups.map((group) => group.title)).toEqual(['Sobre Papel', 'Papel encima']);
				expect(seen.groups[0].pairs).toEqual(['tinta', 'anil', 'teja', 'encino'].map((text) => `${text} over papel`));
				expect(seen.groups[1].pairs).toEqual(['tinta', 'anil', 'teja', 'encino'].map((ground) => `papel over ${ground}`));
				for (const group of seen.groups) {
					expect(group.tops, group.title).toHaveLength(4);
					// Two to a row on a phone
					expect(group.tops[1], group.title).toBe(group.tops[0]);
					expect(group.lefts[1], group.title).toBeGreaterThan(group.lefts[0]);
					expect(group.tops[2], group.title).toBeGreaterThan(group.tops[0]);
				}
				expect(seen.groups[0].tops[0]).toBeLessThan(seen.groups[1].tops[0]);
				expect(seen.wide).toBe(390);
				const said = await page.raw.textContent('main');
				expect(said).toContain('Sobre Papel se usan Tinta, Añil, Teja y Encino. Sobre Tinta, Añil, Teja y Encino se usa solo Papel.');
				expect(said).toContain('Vale para texto, iconos y figuras');
				expect(said).toContain('Los estados de la interfaz conservan sus reglas');
				expect(said).not.toMatch(/Tinta sobre Teja|24 px o más, o texto/);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('is not contradicted by the minimums of Accessibility', async () => {
		const page = await openManual('foundations/accessibility', { width: 390, height: 844, touch: true });
		try {
			expect(await page.raw.textContent('main')).not.toContain('Tinta sobre Teja');
		} finally {
			await page.close();
		}
	}, 60000);
});

/** The text of each of the pages asked, with the spaces of the source as one. */
async function texts(paths: string[]) {
	const found: Record<string, string> = {};
	for (const path of paths) {
		const page = await openManual(`foundations/${path}`, { width: 390, height: 844, touch: true });
		try {
			found[path] = (await page.raw.textContent('main'))!.replace(/\s+/g, ' ');
		} finally {
			await page.close();
		}
	}
	return found;
}

/** The pages a page sends the person to for what it does not tell, in order. */
const sent = (page: Awaited<ReturnType<typeof openManual>>) => page.raw.$$eval('main .see a', (links) => links.map((link) => new URL((link as HTMLAnchorElement).href).searchParams.get('doc')));

describe('the interface colors (TELAR-278)', () => {
	it('tells what each state is for on its card, with icon and word in light and in dark side by side', async () => {
		const page = await openManual('foundations/ui-neutrals', { width: 390, height: 844, touch: true });
		try {
			const cards = await page.raw.$$eval('[data-status]', (nodes) =>
				nodes.map((card) => ({
					name: (card as HTMLElement).dataset.status!,
					use: card.querySelector('.about p')!.textContent!.trim(),
					halves: [...card.querySelectorAll<HTMLElement>('.half')].map((half) => ({ mode: half.dataset.mode!, value: half.dataset.value!, icon: !!half.querySelector('svg'), word: half.querySelector('.state')!.textContent!.trim(), box: half.getBoundingClientRect().toJSON() as DOMRect }))
				}))
			);
			expect(cards.map((card) => [card.name, card.use])).toEqual([
				['danger', 'Errores y borrar.'],
				['success', 'Confirmaciones.'],
				['warning', 'Un estado que se espera o se resuelve (bloqueo, cuenta desactivada).'],
				['info', 'Avisos y toasts informativos. Nunca una acción.']
			]);
			const ratios = await page.raw.$$eval('[data-status] [data-ratio]', (nodes) => nodes.map((node) => [node.closest<HTMLElement>('[data-status]')!.dataset.status!, (node as HTMLElement).dataset.mode!, Number((node as HTMLElement).dataset.ratio), (node as HTMLElement).dataset.pass] as const));
			expect(ratios).toHaveLength(8);
			for (const [name, mode, measured, pass] of ratios) {
				expect(measured, `${mode} ${name}`).toBeCloseTo(roleContrast(tokens, name, mode as Mode)!.ratio, 6);
				expect(pass, `${mode} ${name}`).toBe('true');
			}
			for (const card of cards) {
				expect(card.halves.map((half) => half.mode), card.name).toEqual(['light', 'dark']);
				expect(card.halves[0].box.top).toBe(card.halves[1].box.top);
				expect(card.halves[1].box.left).toBeGreaterThan(card.halves[0].box.left);
				for (const half of card.halves) {
					expect(half.value).toBe(tone(tokens, card.name, half.mode as Mode).value);
					expect(half.icon, card.name).toBe(true);
					expect(half.word.length, card.name).toBeGreaterThan(0);
				}
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows the three card tints, each with its two primitives, and sends to the pages that tell the rest', async () => {
		const page = await openManual('foundations/ui-neutrals', { width: 390, height: 844, touch: true });
		try {
			const tints = await page.raw.$$eval('[data-tint-card]', (nodes) => nodes.map((card) => ({ token: card.querySelector('.token')!.textContent!.trim(), primitives: [...card.querySelectorAll('dd')].map((one) => one.textContent!.trim()), modes: [...card.querySelectorAll<HTMLElement>('.half')].map((half) => half.dataset.mode) })));
			expect(tints).toEqual(['anil', 'teja', 'encino'].map((name) => ({ token: `--tint-${name}`, primitives: [`--${name}-tinte`, `--${name}-tinte-noche`], modes: ['light', 'dark'] })));
			expect(await sent(page)).toEqual(['foundations/color-roles', 'foundations/accent-palette', 'foundations/states']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('leaves each fact in one page only', async () => {
		const found = await texts(['brand-palette', 'ui-neutrals', 'color-roles', 'accent-palette', 'accessibility']);
		const homes: [string, string][] = [
			['Teja y Encino aparecen como tinte o bloque, nunca como estado.', 'ui-neutrals'],
			['Éxito, Advertencia e Información solo dicen su estado.', 'ui-neutrals'],
			['Errores y borrar.', 'ui-neutrals'],
			['Añil no pasa sobre Tinta, así que en oscuro es Añil claro', 'accent-palette'],
			['Un color que hay que distinguir también cambia de claridad, no solo de tono.', 'accessibility'],
			['ni lleva texto', 'color-roles']
		];
		for (const [fact, home] of homes) expect(Object.keys(found).filter((path) => found[path].includes(fact)), fact).toEqual([home]);
		expect(found.accessibility).toContain('error, éxito, advertencia e información llevan icono y texto');
		expect(found['brand-palette']).not.toContain('Teja no es el color de error');
		expect(found['ui-neutrals']).not.toContain('Roles in light');
		expect(found['color-roles']).not.toContain('Nunca solo por color');
	}, 180000);
});

describe('each color role applied (TELAR-278)', () => {
	// The states are told in UI neutrals with the card tints, and the selection tint in Accent palette
	const elsewhere = /^(danger|success|warning|info|accent-tint|tint-.*)$/;
	const own = [...tokens.color.roles, ...tokens.elevation].map((token) => token.name).filter((name) => !elsewhere.test(name));
	const code = own.filter((name) => name.startsWith('code-'));

	for (const mode of ['light', 'dark'] as Mode[]) {
		it(`shows every role on a sample in light and in dark side by side, with what it is for, opened in ${mode}`, async () => {
			const page = await openManual('foundations/color-roles', { width: 390, height: 844, touch: true, theme: mode });
			try {
				const cards = await page.raw.$$eval('article[data-role]', (nodes) =>
					nodes.map((card) => ({
						name: (card as HTMLElement).dataset.role!,
						use: card.querySelector('.use')?.textContent?.trim() ?? '',
						halves: [...card.querySelectorAll<HTMLElement>('.half')].map((half) => ({ mode: half.dataset.mode!, sample: !!half.querySelector('.sample > *'), box: half.getBoundingClientRect().toJSON() as DOMRect }))
					}))
				);
				expect(cards.map((card) => card.name).sort()).toEqual(own.filter((name) => !code.includes(name)).sort());
				for (const card of cards) {
					expect(card.use.length, card.name).toBeGreaterThan(5);
					expect(card.halves.map((half) => [half.mode, half.sample]), card.name).toEqual([['light', true], ['dark', true]]);
					expect(card.halves[0].box.top, card.name).toBe(card.halves[1].box.top);
					expect(card.halves[1].box.left, card.name).toBeGreaterThan(card.halves[0].box.left);
				}
				// The roles of the code are seen on one block of code in each mode, and each one says its two values
				expect(await page.raw.$$eval('[data-code]', (nodes) => nodes.map((node) => (node as HTMLElement).dataset.code))).toEqual(['light', 'dark']);
				const rows = await page.raw.$$eval('li[data-role]', (nodes) => nodes.map((node) => [(node as HTMLElement).dataset.role!, [...node.querySelectorAll<HTMLElement>('.tone')].map((tone) => tone.dataset.mode).join(), node.querySelector('.use')!.textContent!.trim().length > 5] as const));
				expect(rows).toEqual(code.map((name) => [name, 'light,dark', true]));
				const pairs = await page.raw.$$eval('article[data-role]', (nodes) => nodes.filter((node) => node.querySelector('[data-ratio]')).map((node) => node.querySelector('.pairname')!.textContent!.replace(/\s+/g, ' ').trim()));
				expect(pairs).toContain('text sobre surface · mínimo 4.5:1');
				expect(pairs).toContain('line-strong sobre surface · mínimo 3:1');
				expect(pairs).toHaveLength(5);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('sends to the pages that tell the roles and the minimums it does not repeat', async () => {
		const page = await openManual('foundations/color-roles', { width: 390, height: 844, touch: true });
		try {
			const state = 'foundations/ui-neutrals';
			expect(await sent(page)).toEqual(['foundations/accent-palette', state, state, state, state, state, 'foundations/accessibility', 'foundations/states']);
			const said = (await page.raw.textContent('main'))!;
			expect(said).not.toContain('El mínimo es 4.5:1');
			expect(said).not.toMatch(/acción principal por sección/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('leaves the measured contrast of the roles here, and Accessibility sends to it', async () => {
		const page = await openManual('foundations/accessibility', { width: 390, height: 844, touch: true });
		try {
			expect(await page.raw.locator('[data-measured]').count()).toBe(0);
			expect(await sent(page)).toEqual(['foundations/color-roles', 'foundations/states', 'foundations/motion']);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('trying an accent (TELAR-278)', () => {
	const rows = accentRows(tokens);
	for (const mode of ['light', 'dark'] as Mode[]) {
		it(`applies the chosen accent to a button, a chosen element and a link, in light and in dark, and to nothing else, opened in ${mode}`, async () => {
			const page = await openManual('foundations/accent-palette', { width: 390, height: 844, touch: true, theme: mode, reducedMotion: true });
			try {
				const sample = () =>
					page.raw.$$eval('[data-accent-sample]', (halves) =>
						halves.map((half) => ({
							mode: (half as HTMLElement).dataset.accentSample!,
							button: getComputedStyle(half.querySelector('.t-btn--primary')!).backgroundColor,
							chosen: getComputedStyle(half.querySelector('.t-pill[aria-pressed="true"]')!).color,
							tint: getComputedStyle(half.querySelector('.t-pill[aria-pressed="true"]')!).backgroundColor,
							link: getComputedStyle(half.querySelector('.t-link')!).color,
							value: half.querySelector('.value')!.textContent!.trim(),
							box: half.getBoundingClientRect().toJSON() as DOMRect
						}))
					);
				/** What stays as it was: the accent of the manual, what it saves and the accent of its bar and its measures. */
				const rest = () => page.raw.evaluate(() => ({ manual: getComputedStyle(document.querySelector('.dx')!).getPropertyValue('--accent'), saved: JSON.stringify({ ...localStorage }), address: location.href, cards: [...document.querySelectorAll('article[data-accent] .tone')].map((tone) => (tone as HTMLElement).dataset.value).join() }));
				const before = await rest();
				expect(await page.raw.locator('[data-pick]').count()).toBe(rows.length);
				const first = await sample();
				expect(first.map((half) => half.mode)).toEqual(['light', 'dark']);
				expect(first[0].box.top).toBe(first[1].box.top);
				expect(first.map((half) => half.value)).toEqual([rows[0].value.light, rows[0].value.dark]);
				const teja = rows.find((row) => row.name === 'teja')!;
				await page.raw.locator('[data-pick="teja"]').tap();
				await page.raw.waitForFunction((wanted) => document.querySelector('[data-accent-sample="light"] .value')!.textContent!.trim() === wanted, teja.value.light);
				// The colors of a Telar control change over its transition
				await expect.poll(async () => (await sample()).flatMap((half) => [half.button, half.chosen, half.link])).toEqual((['light', 'dark'] as Mode[]).flatMap((shown) => Array(3).fill(rgbOf(teja.value[shown]))));
				const after = await sample();
				for (const [at, half] of after.entries()) {
					const wanted = rgbOf(teja.value[half.mode as Mode]);
					for (const part of [half.button, half.chosen, half.link]) expect(part, half.mode).toBe(wanted);
					expect(half.tint, half.mode).not.toBe(first[at].tint);
				}
				expect(await page.raw.$$eval('[data-pick][aria-pressed="true"]', (nodes) => nodes.map((node) => (node as HTMLElement).dataset.pick))).toEqual(['teja']);
				expect(await rest()).toEqual(before);
				await page.raw.reload();
				await page.raw.waitForSelector('html[data-ready="1"]');
				expect((await sample()).map((half) => half.value)).toEqual([rows[0].value.light, rows[0].value.dark]);
			} finally {
				await page.close();
			}
		}, 90000);
	}

	it('says for each accent how many of its eight measures pass and the lowest, with the eight behind a tap', async () => {
		const page = await openManual('foundations/accent-palette', { width: 390, height: 844, touch: true });
		try {
			const cards = await page.raw.$$eval('article[data-accent]', (nodes) => nodes.map((card) => ({ name: (card as HTMLElement).dataset.accent!, summary: card.querySelector('summary')!.textContent!.replace(/\s+/g, ' ').trim(), tall: card.querySelector('summary')!.getBoundingClientRect().height, open: card.querySelector('details')!.open, measures: card.querySelectorAll('details [data-ratio]').length, halves: [...card.querySelectorAll<HTMLElement>('[data-strip]')].map((half) => half.dataset.strip).join() })));
			expect(cards.map((card) => card.name)).toEqual(rows.map((row) => row.name));
			for (const [at, card] of cards.entries()) {
				const every = (['light', 'dark'] as Mode[]).flatMap((mode) => [rows[at].onAccent[mode], rows[at].overTint[mode], rows[at].asText[mode].surface, rows[at].asText[mode].surfaceAlt]);
				expect(card.summary, card.name).toBe(`✓ 8 de 8 Medidas · la menor ${show(Math.min(...every.map((one) => one.ratio)))}:1`);
				expect(card.tall).toBeGreaterThanOrEqual(44);
				expect([card.open, card.measures, card.halves]).toEqual([false, 8, 'light,dark']);
			}
		} finally {
			await page.close();
		}
	}, 60000);
});

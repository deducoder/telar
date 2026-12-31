import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';
import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openManual } from '../browser/harness';
import { apart } from './manual/states/apart';
import { families, pieces, still, within } from './manual/states/pieces';
import { stateNames, states } from './manual/states/states';
import { departs } from './states-follow';

afterAll(closeHarness);

const desk = { width: 1280, height: 900 };

/** Goes to a piece with the `Select` of the page. */
async function choose(page: Page, key: string) {
	const section = page.locator('[data-section="pieces"]');
	await section.locator('.choose select').selectOption(key);
	await section.locator(`[data-piece="${key}"]`).waitFor();
	// The class of a state is put as the piece is drawn, and its change is a transition
	await page.waitForFunction(atRest);
	return section;
}

/** How everything inside a box looks: what it changes from one state to another. */
const looks = (page: Page, selector: string) =>
	page.locator(selector).evaluate((box) => {
		// What turns without end is read where it starts: two readings would find it in two places
		for (const one of box.getAnimations({ subtree: true })) {
			if (one.effect?.getTiming().iterations !== Infinity) continue;
			one.pause();
			one.currentTime = 0;
		}
		return [box, ...box.querySelectorAll('*')]
			.map((node) => {
				const now = getComputedStyle(node);
				const after = getComputedStyle(node, '::after');
				const ring = now.outlineStyle === 'none' || now.outlineWidth === '0px' ? '' : [now.outlineColor, now.outlineOffset];
				return [now.backgroundColor, now.color, now.opacity, now.boxShadow, now.transform, now.scale, now.filter, now.borderColor, now.textDecorationColor, ring, after.transform, after.borderColor, after.boxShadow, after.outlineStyle === 'none' ? '' : after.outlineColor, node.childElementCount ? '' : node.textContent].join(' ');
			})
			.join('\n');
	});

/** The ten states as a page says them, written here apart from what puts the link. */
const SAID = /(?<!mantener |manteniendo )(señalad|al señalar|presionad|al presionar|elegid[oa]|(?<!\p{L})foco(?!\p{L})|esperando|mientras espera|apagad|desactivad|deshabilitad|revisando|comprobad[oa]|(?<!\p{L})error(es)?(?!\p{L}))/iu;

describe('the page of the states', () => {
	it('tells the ten states in order, each drawn, with what it means and what it changes', async () => {
		const page = await openManual('foundations/states', { ...desk, theme: 'light' });
		try {
			const rows = page.raw.locator('[data-section="list"] [data-state]');
			expect(await rows.evaluateAll((all) => all.map((one) => one.getAttribute('data-state')))).toEqual([...stateNames]);
			for (const [at, name] of stateNames.entries()) {
				expect(await rows.nth(at).locator('.said > *').allTextContents(), name).toEqual([name, states[name].means, states[name].changes]);
				expect((await rows.nth(at).locator('[data-held] :is(button, input)').first().boundingBox())!.width, name).toBeGreaterThan(20);
			}
		} finally {
			await page.close();
		}
	});

	it('draws what wins when two meet as the one that wins, and what adds up as neither of them', async () => {
		const page = await openManual('foundations/states', { ...desk, theme: 'light' });
		try {
			const pairs = page.raw.locator('[data-pair]');
			expect(await pairs.count()).toBe(6);
			for (let at = 0; at < 6; at++) {
				const pair = (await pairs.nth(at).getAttribute('data-pair'))!;
				const wins = await pairs.nth(at).getAttribute('data-wins');
				const seen = (one: number) => looks(page.raw, `[data-pair="${pair}"] .one:nth-child(${one}) [data-held]`);
				// What waits shows it a moment after
				if (wins) await expect.poll(async () => (await seen(3)) === (await seen(pair.startsWith(wins) ? 1 : 2)), { message: pair }).toBe(true);
				await page.raw.waitForFunction(atRest);
				expect(await seen(wins && !pair.startsWith(wins) ? 1 : 2), pair).not.toBe(await seen(3));
				expect(await pairs.nth(at).locator('> p b').textContent(), pair).toBe(wins ? `Gana ${wins.toLowerCase()}.` : 'Se suman.');
				if (!wins) expect(await seen(1), pair).not.toBe(await seen(3));
			}
			expect(await page.raw.locator('[data-order] b').allTextContents()).toEqual(['Apagado > Esperando > Presionado > Señalado', 'Error > Revisando > Comprobado']);
		} finally {
			await page.close();
		}
	});

	it('is one step away from every page that names a state', async () => {
		const page = await openManual('foundations/states', desk);
		try {
			const root = fileURLToPath(new URL('./manual/pages/', import.meta.url));
			const paths = ['components', 'foundations'].flatMap((group) => readdirSync(`${root}${group}`).map((file) => `${group}/${file.replace('.svelte', '')}`)).filter((path) => path !== 'foundations/states');
			const without: string[] = [];
			let named = 0;
			for (const path of paths) {
				await page.raw.goto(page.raw.url().replace(/doc=[^&#]*.*$/, `doc=${path}`));
				// A page of components arrives with its files
				await page.raw.locator('main :is([data-section], section)').first().waitFor({ timeout: 10000 });
				const main = page.raw.locator('main').first();
				// What the page tells, without what its examples say: a badge of what is `apagado` is not a state of a piece
				const tells = await main.evaluate((node) => {
					const text = node.cloneNode(true) as HTMLElement;
					for (const example of text.querySelectorAll('[data-demo], [data-try], [data-state-table], style')) example.remove();
					return [...text.querySelectorAll('p, li, td, b, h2, h3')].map((one) => one.textContent).join(' ');
				});
				if (!SAID.test(tells) && !(await main.locator('[data-state-table]').count())) continue;
				named++;
				if (!(await main.locator('.see a[href*="doc=foundations/states"]').count())) without.push(path);
			}
			expect(without).toEqual([]);
			expect(named).toBeGreaterThan(30);
			await page.raw.goto(page.raw.url().replace(/doc=[^&#]*.*$/, 'doc=foundations/accessibility'));
			await page.raw.locator('main .see a[href*="doc=foundations/states"]').first().click();
			await page.raw.locator('main h1', { hasText: 'States' }).waitFor();
		} finally {
			await page.close();
		}
	}, 180000);

	it('draws the option of a Select as the browser draws the one of its open list', async () => {
		// WebKit keeps the focus in the field while its list is open: it has no option in focus to read
		const page = await openManual('components/select', { ...desk, engine: 'chromium', theme: 'light' });
		const look = (node: Element) => {
			const { backgroundColor, color, fontSize, fontWeight, minHeight, borderRadius, paddingLeft, outlineColor, outlineStyle } = getComputedStyle(node);
			return { backgroundColor, color, fontSize, fontWeight, minHeight, borderRadius, paddingLeft, ...(outlineStyle === 'none' ? {} : { outlineColor }) };
		};
		try {
			const field = page.raw.locator('main .t-select > select').first();
			// From the keyboard and with the field in sight: a page that moves closes the list
			await field.evaluate((one) => new Promise<void>((done) => {
				one.scrollIntoView({ block: 'center', behavior: 'instant' });
				requestAnimationFrame(() => requestAnimationFrame(() => done()));
			}));
			const list = async (open: boolean) => expect.poll(() => field.evaluate((one) => one.matches(':open'))).toBe(open);
			const current = field.locator('option:focus');
			await field.focus();
			await page.raw.keyboard.press('Space');
			await list(true);
			await current.waitFor();
			await page.raw.keyboard.press('ArrowDown');
			await page.raw.keyboard.press('Enter');
			await list(false);
			await page.raw.keyboard.press('Space');
			await list(true);
			await field.locator('option:checked:focus').waitFor();
			await page.raw.keyboard.press('ArrowDown');
			await field.locator('option:focus:not(:checked)').waitFor();
			const real = { chosen: await field.locator('option:checked').evaluate(look), focus: await field.locator('option:focus-visible').evaluate(look), mark: await field.locator('option:checked').evaluate((node) => getComputedStyle(node, '::checkmark').backgroundColor) };
			await page.raw.goto(page.raw.url().replace(/doc=[^&#]*.*$/, 'doc=foundations/states'));
			const section = await choose(page.raw, 'option');
			const drawn = (state: string) => section.locator(`[data-state="${state}"] [data-one]`);
			await expect.poll(() => drawn('Foco').evaluate(look)).toEqual(real.focus);
			expect(await drawn('Elegido').evaluate(look)).toEqual(real.chosen);
			expect(await drawn('Elegido').locator('svg').evaluate((node) => getComputedStyle(node).color)).toBe(real.mark);
		} finally {
			await page.close();
		}
	});

	for (const family of families) {
		it(`shows each piece of ${family.name} in the states it has, and says which do not apply`, async () => {
			const page = await openManual('foundations/states', { ...desk, theme: 'light' });
			try {
				const wrong: string[] = [];
				for (const [key, piece] of Object.entries(family.pieces)) {
					const section = await choose(page.raw, key);
					const boxes = section.locator('[data-piece] > li');
					expect(await boxes.locator('> b').allTextContents(), key).toEqual([...stateNames]);
					const rest = await looks(page.raw, '[data-piece] [data-state="Reposo"] .place');
					for (const name of stateNames.slice(1)) {
						const box = section.locator(`[data-state="${name}"]`);
						if (!(await box.locator('[data-held]').count())) {
							expect(await box.locator('.place').textContent(), `${key} ${name}`).toBe('No aplica');
							continue;
						}
						const seen = () => looks(page.raw, `[data-piece] [data-state="${name}"] .place`);
						// What waits shows it a moment after
						if (name === 'Esperando') await expect.poll(seen, { message: `${key} ${name}` }).not.toBe(rest);
						if ((await seen()) === rest) wrong.push(`${key}: ${name} looks as at rest`);
					}
					for (const state of await page.raw.evaluate(departs)) if (!apart.some((one) => one.pieces.includes(key) && one.states.includes(state as (typeof stateNames)[number]))) wrong.push(`${key}: ${state} is not as the list says, and the page does not tell it`);
					expect(await section.locator('.choose a').getAttribute('href'), key).toContain(piece.path);
					expect(await section.locator('[data-differs] p').allTextContents(), key).toEqual(apart.filter((one) => one.pieces.includes(key)).map((one) => `${one.what} ${one.why}`));
				}
				expect(wrong).toEqual([]);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it.each(['light', 'dark'] as const)('draws and tells how four pieces answer in their own way (%s)', async (theme) => {
		const page = await openManual('foundations/states', { ...desk, theme });
		try {
			const css = (value: string) =>
				page.raw.evaluate((value) => {
					const probe = document.querySelector('main')!.appendChild(document.createElement('i'));
					probe.style.color = value;
					const { color } = getComputedStyle(probe);
					probe.remove();
					return color;
				}, value);
			const [accent, danger, muted, half] = [await css('var(--accent)'), await css('var(--danger)'), await css('var(--text-muted)'), await css('color-mix(in srgb,var(--danger) 50%,transparent)')];
			const seen = async (key: string, state: string, part: string) => {
				const section = await choose(page.raw, key);
				const look = await section.locator(`[data-state="${state}"] ${part}`).first().evaluate((node) => {
					const { outlineStyle, outlineColor, boxShadow, backgroundColor, color } = getComputedStyle(node);
					return { ring: outlineStyle === 'none' ? '' : outlineColor, boxShadow, backgroundColor, color };
				});
				return { ...look, told: (await section.locator('[data-differs] p').allTextContents()).join(' ') };
			};
			const code = await seen('code-input', 'Foco', '.is-on');
			expect([code.ring, code.boxShadow]).toEqual(['', `${accent} 0px 0px 0px 1px inset`]);
			expect(code.told).toContain('el de la casilla que sigue en un código, se pone azul en vez de llevar anillo');
			const arrow = await seen('disclosure', 'Foco', '.t-disc-i');
			expect([arrow.ring, (await seen('disclosure', 'Foco', '.t-disc')).ring]).toEqual([accent, '']);
			expect(arrow.told).toContain('Rodea solo el círculo de su flecha');
			const fill = await seen('slider', 'Error', '.t-slider-fill');
			expect([fill.backgroundColor, (await seen('slider', 'Error', '.t-slider-thumb')).backgroundColor]).toEqual([danger, danger]);
			expect(fill.told).toContain('su barra y su círculo se ponen rojos');
			expect(fill.told).not.toContain('lo dicen su símbolo y su texto');
			const off = await seen('menu-removes', 'Apagado', '[data-one]');
			expect([off.color, (await seen('menu-removes', 'Apagado', '[data-one] small')).color]).toEqual([half, muted]);
			expect(off.told).toContain('siguen en rojo, a la mitad; la razón va en gris');
		} finally {
			await page.close();
		}
	});

	it.each([390, 1280])('draws every piece as wide as it is with room around it at %i', async (width) => {
		const page = await openManual('foundations/states', { width, height: 844, theme: 'light', touch: width < 1024 });
		try {
			const ROUND: Record<string, [string, string]> = { days: ['.t-days > button', '40 x 40'], day: ['.t-cal-body button > span', '40 x 40'], swatches: ['.t-swatch', '44 x 44'] };
			const narrow: string[] = [];
			for (const [key, piece] of Object.entries(pieces)) {
				const section = await choose(page.raw, key);
				// What the page itself gives a width to measures what it does in a product
				if (key in ROUND) {
					const [part, size] = ROUND[key];
					const sizes = await section.locator(`[data-held] ${part}`).evaluateAll((all) => all.map((one) => `${(one as HTMLElement).offsetWidth} x ${(one as HTMLElement).offsetHeight}`));
					if (!sizes.length) narrow.push(`${key}: no ${part}`);
					narrow.push(...new Set(sizes.filter((one) => one !== size).map((one) => `${key}: ${part} of ${one}`)));
				}
				const found = await page.raw.evaluate((wide) =>
					[...document.querySelectorAll('[data-piece] [data-held]')].flatMap((held) => {
						const room = document.querySelector('[data-piece]')!.parentElement!.appendChild(document.createElement('div'));
						// A field or a row takes the width it is given; anything else has all the room it wants
						room.style.width = wide ? `${held.getBoundingClientRect().width}px` : '320px';
						const real = room.appendChild(held.cloneNode(true) as HTMLElement);
						real.style.display = 'block';
						// One that is centered would be as narrow as before
						for (const one of real.querySelectorAll<HTMLElement>('*')) one.style.justifySelf = 'stretch';
						const sizes = (box: Element) => [...box.querySelectorAll<HTMLElement>(':is([data-one], button, a, input, select, textarea, label:not(:has(> [type=checkbox].t-check)))')].map((one) => one.offsetWidth);
						const [drawn, free] = [sizes(held), sizes(real)];
						room.remove();
						if (!drawn.some((one) => one > 0)) return [`${held.closest('[data-state]')!.getAttribute('data-state')}: nothing to measure`];
						return drawn.some((one, i) => one < free[i] - 1) ? [`${held.closest('[data-state]')!.getAttribute('data-state')}: ${drawn} of ${free}`] : [];
					}),
					!!piece.wide
				);
				narrow.push(...found.map((one) => `${key} ${one}`));
			}
			expect(narrow).toEqual([]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('tells together everything that is different, and what is made of each piece', async () => {
		const page = await openManual('foundations/states', { ...desk, theme: 'light' });
		try {
			const told = await page.raw.locator('[data-apart]').evaluateAll((all) => all.map((one) => [...one.children].map((part) => part.textContent)));
			expect(told).toEqual(apart.map((one) => [one.title, one.pieces.map((key) => pieces[key].name).join(', '), one.what, one.why]));
			const made = await page.raw.locator('[data-made] span').allTextContents();
			expect([...new Set(made.flatMap((names) => names.split(', ')))].sort()).toEqual(Object.keys(within).sort());
			expect(await page.raw.locator('[data-section="pieces"]').innerText()).toContain(still.join(', '));
		} finally {
			await page.close();
		}
	});

	for (const width of [320, 390, 1280]) {
		it(`is read at ${width} without scrolling sideways, with any piece`, async () => {
			const page = await openManual('foundations/states', { width, height: 844, theme: 'light', touch: width < 1024 });
			try {
				const wide = () => page.raw.evaluate((width) => {
					const out = [...document.querySelectorAll('main [data-held]')].filter((held) => {
						const place = held.parentElement!.getBoundingClientRect();
						return [...held.querySelectorAll('*')].some((node) => {
							const one = node.getBoundingClientRect();
							return one.width > 1 && node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && getComputedStyle(node).clipPath === 'none' && /* where a finger takes a slider, wider than what is drawn */ !node.matches('[type=range]') && (one.left < place.left - 1 || one.right > place.right + 1);
						});
					});
					return [document.documentElement.scrollWidth > width ? 'the page' : '', ...out.map((one) => one.closest('[data-state],[data-pair]')!.getAttribute('data-state') ?? 'a pair')].filter(Boolean);
				}, width);
				const wrong = [...(await wide())];
				for (const key of Object.keys(pieces)) {
					await choose(page.raw, key);
					wrong.push(...(await wide()).map((one) => `${key}: ${one}`));
				}
				expect(wrong).toEqual([]);
			} finally {
				await page.close();
			}
		}, 90000);
	}
});

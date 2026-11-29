import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { accentRows, listed, modes, palette, roleContrast, show, tokens, tone, type Mode } from './playground/manual/color/color';
import { ratio } from '../../tokens/contrast.ts';

afterAll(closeHarness);

const pages = ['brand-palette', 'ui-neutrals', 'color-roles', 'accent-palette'];
const read = (mode: Mode, path: string) => openManual(`foundations/${path}`, { width: 1440, height: 900, theme: mode });

/** What every value of a page says, with the token, the mode and the accent it is for. */
const tones = (page: Awaited<ReturnType<typeof read>>) =>
	page.raw.$$eval('.tone', (nodes) => nodes.map((node) => ({ token: (node as HTMLElement).dataset.token!, mode: (node as HTMLElement).dataset.mode!, accent: (node as HTMLElement).dataset.accent, value: (node as HTMLElement).dataset.value!, shown: node.querySelector('code')!.textContent!, dot: (node.querySelector('i') as HTMLElement | null)?.style.backgroundColor ?? null })));

/** The pages whose values are the tokens' as they are, with no accent of their own. */
const livePages = ['brand-palette', 'ui-neutrals', 'color-roles'];

const rgb = (hex: string) => {
	const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
	return `rgb(${r}, ${g}, ${b})`;
};

describe('the colors of the manual in light and in dark', () => {
	for (const mode of modes) {
		it(`shows every color of the brand with its name, its token and its value, opened in ${mode}`, async () => {
			const page = await read(mode, 'brand-palette');
			try {
				expect(await page.raw.textContent('h1')).toBe('Brand palette');
				const cards = await page.raw.$$eval('[data-color]', (nodes) => nodes.map((card) => ({ name: card.querySelector('.name')!.textContent!.trim(), token: card.querySelector('.token')!.textContent!.trim() })));
				expect(cards.map((card) => card.name)).toEqual(['Papel', 'Tinta', 'Añil', 'Teja', 'Encino']);
				expect(cards.map((card) => card.token)).toEqual(['--papel', '--tinta', '--anil', '--teja', '--encino']);
				// A brand color is one value in the two modes: its card says it once, painted with it
				const painted = await page.raw.$$eval('[data-color] .tone', (nodes) => nodes.map((node) => ({ token: (node as HTMLElement).dataset.token!, value: (node as HTMLElement).dataset.value!, shown: node.querySelector('code')!.textContent!, ground: getComputedStyle(node).backgroundColor })));
				expect(painted).toHaveLength(5);
				for (const found of painted) {
					const name = found.token.slice(2);
					for (const each of modes) expect(found.value, `${name} ${each}`).toBe(tone(tokens, name, each).value);
					expect(found.shown).toBe(found.value);
					expect(found.ground).toBe(rgb(found.value));
				}
				expect(await page.raw.textContent('main')).toContain('Los cinco son iguales en claro y en oscuro.');
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('lists the neutrals, the status colors and the card tints of UI neutrals with their values', async () => {
		const page = await read('light', 'ui-neutrals');
		try {
			const names = await page.raw.$$eval('[data-color]', (nodes) => nodes.map((node) => (node as HTMLElement).dataset.color!));
			expect(names).toEqual(expect.arrayContaining(['papel', 'carbon', 'piedra', 'danger', 'info']));
			const said = (await page.raw.textContent('main'))!;
			for (const name of ['anil', 'teja', 'encino']) for (const primitive of [`--${name}-tinte`, `--${name}-tinte-noche`]) expect(said).toContain(primitive);
			const found = await tones(page);
			for (const one of found) expect(one.value, `${one.token} ${one.mode}`).toBe(tone(tokens, one.token.slice(2), one.mode as Mode).value);
			for (const token of ['--danger', '--tint-encino'])
				expect(found.filter((one) => one.token === token).map((one) => [one.mode, one.value])).toEqual(modes.map((mode) => [mode, tone(tokens, token.slice(2), mode).value]));
		} finally {
			await page.close();
		}
	}, 60000);

	it('paints with what tokens.css says: the live value of every token the pages show is the value of tokens.json, in both themes', async () => {
		for (const [mode, path] of livePages.flatMap((path) => modes.map((mode) => [mode, path] as const))) {
			const page = await read(mode, path);
			try {
				const probes = await page.raw.evaluate(() => {
					const root = document.querySelector('.telar')!;
					const probe = document.createElement('i');
					root.append(probe);
					const out: { token: string; live: string }[] = [];
					for (const node of document.querySelectorAll<HTMLElement>('.tone[data-mode]')) {
						const token = node.dataset.token!;
						probe.style.background = `var(${token})`;
						out.push({ token: `${token}:${node.dataset.mode}`, live: getComputedStyle(probe).backgroundColor });
					}
					probe.remove();
					return out;
				});
				const shown = await tones(page);
				let compared = 0;
				for (const [index, found] of shown.entries()) {
					// A page opened in a mode shows both: its live value is compared where the theme is the one asked
					// A brand color is told once and is the same in both modes, so its live value is compared in the two themes
					const everyTheme = path === 'brand-palette';
					if ((!everyTheme && found.mode !== mode) || !found.value.startsWith('#')) continue;
					// The browser gives `rgb(36, 62, 146)`, or `color(srgb 0.14 0.24 0.57)` for a mix
					const numbers = probes[index].live.match(/[\d.]+/g)!.slice(0, 3).map(Number);
					const live = probes[index].live.startsWith('color(') ? numbers.map((unit) => unit * 255) : numbers;
					const wanted = [1, 3, 5].map((start) => parseInt(found.value.slice(start, start + 2), 16));
					// accent-tint is a color-mix the browser rounds on its own
					wanted.forEach((channel, at) => expect(Math.abs(channel - live[at]), `${found.token} ${mode}`).toBeLessThanOrEqual(1));
					compared++;
				}
				expect(compared, path).toBeGreaterThanOrEqual(4);
			} finally {
				await page.close();
			}
		}
	}, 120000);
});

describe('the contrast of the color roles', () => {
	for (const mode of modes) {
		it(`shows, for every role with a text over a background, the ratio computed from its values and whether it reaches 4.5:1, opened in ${mode}`, async () => {
			const page = await read(mode, 'color-roles');
			try {
				const cells = await page.raw.$$eval('article[data-role] [data-ratio]', (nodes) =>
					nodes.map((node) => ({ role: node.closest<HTMLElement>('[data-role]')!.dataset.role!, mode: (node as HTMLElement).dataset.mode!, ratio: Number((node as HTMLElement).dataset.ratio), needed: Number((node as HTMLElement).dataset.needed), pass: (node as HTMLElement).dataset.pass === 'true', text: node.textContent!.replace(/\s+/g, ' ').trim() }))
				);
				// The four states are applied and measured in UI neutrals, which the test of the frame of the color pages reads
				const roles = ['text', 'text-muted', 'line-strong', 'accent', 'on-accent'];
				expect([...new Set(cells.map((cell) => cell.role))].sort()).toEqual([...roles].sort());
				expect(cells).toHaveLength(roles.length * 2);
				for (const cell of cells) {
					const expected = roleContrast(tokens, cell.role, cell.mode as Mode)!;
					// The ratio is computed again here from the two values the page itself shows for the pair
					const colors = palette(tokens, cell.mode as Mode);
					expect(cell.ratio, `${cell.mode} ${cell.role}`).toBeCloseTo(ratio(colors[expected.foregroundName], colors[expected.backgroundName]), 6);
					expect(cell.pass).toBe(cell.ratio >= cell.needed);
					expect(cell.text).toBe(`${cell.pass ? '✓' : '✕'} ${show(cell.ratio)}:1 ${cell.pass ? 'cumple' : 'no cumple'} ${cell.needed}:1`);
				}
				expect(cells.find((cell) => cell.role === 'text' && cell.mode === 'light')!.text).toBe('✓ 17.1:1 cumple 4.5:1');
				expect(cells.find((cell) => cell.role === 'line-strong' && cell.mode === 'dark')!.needed).toBe(3);
				expect(cells.filter((cell) => cell.needed === 4.5).every((cell) => cell.pass)).toBe(true);
				for (const colored of await page.raw.$$eval('[data-pass]', (nodes) => nodes.map((node) => [(node as HTMLElement).dataset.pass, node.classList.contains('pass') ? 'pass' : node.classList.contains('fail') ? 'fail' : '']))) expect(colored[1]).toBe(colored[0] === 'true' ? 'pass' : 'fail');
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('lists every role of the tokens with its light and dark value, and every surface, text, accent, status and tint of them', async () => {
		const page = await read('light', 'color-roles');
		try {
			const shown = await page.raw.$$eval('main [data-role]', (rows) => rows.map((row) => (row as HTMLElement).dataset.role!));
			const roles = tokens.color.roles.map((role) => role.name).filter((name) => !/^(danger|success|warning|info|accent-tint|tint-.*)$/.test(name));
			for (const name of roles) expect(shown, name).toContain(name);
			for (const name of listed(tokens).filter((name) => /^(elevation|shadow)/.test(name))) expect(shown, name).toContain(name);
			expect((await tones(page)).filter((found) => found.token === '--surface-raised').map((found) => found.value)).toEqual([tone(tokens, 'surface-raised', 'light').value, tone(tokens, 'surface-raised', 'dark').value]);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the accent palette', () => {
	it('shows the nine accents with their token, their light and dark values and the contrast of the text over them, over their tint and as text', async () => {
		const page = await read('dark', 'accent-palette');
		try {
			const rows = accentRows(tokens);
			expect(await page.raw.$$eval('article[data-accent]', (nodes) => nodes.map((node) => (node as HTMLElement).dataset.accent))).toEqual(rows.map((row) => row.name));
			const found = await tones(page);
			for (const row of rows)
				for (const mode of modes) {
					const accent = found.find((one) => one.accent === row.name && one.mode === mode && one.token === '--accent')!;
					expect(accent.value).toBe(row.value[mode]);
					expect(accent.shown).toBe(row.value[mode]);
					expect(found.find((one) => one.accent === row.name && one.mode === mode && one.token === '--accent-tint')!.value).toBe(row.tint[mode]);
				}
			const cells = await page.raw.$$eval('article[data-accent] [data-ratio]', (nodes) => nodes.map((node) => ({ ratio: Number((node as HTMLElement).dataset.ratio), pass: (node as HTMLElement).dataset.pass, needed: (node as HTMLElement).dataset.needed })));
			// 9 accents x (on accent, over tint, over surface, over surface-alt) x 2 modes
			expect(cells).toHaveLength(9 * 4 * 2);
			expect(cells.every((cell) => cell.pass === 'true' && cell.needed === '4.5')).toBe(true);
			const onText = await page.raw.textContent('article[data-accent="anil"]');
			expect(onText).toContain('Añil');
			expect(onText).toContain(`${show(rows[0].onAccent.light.ratio)}:1`);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the comparisons of the color pages, which keep both modes whatever the theme in use', () => {
	for (const path of ['ui-neutrals', 'color-roles']) {
		for (const mode of modes) {
			it(`${path} puts light and dark side by side in every comparison, opened in ${mode}`, async () => {
				const page = await read(mode, path);
				try {
					const chips = await page.raw.$$eval('main .chip', (nodes) => nodes.map((chip) => [...chip.children].map((half) => ({ mode: (half as HTMLElement).dataset.mode!, top: half.getBoundingClientRect().top, left: half.getBoundingClientRect().left }))));
					expect(chips.length).toBeGreaterThanOrEqual(7);
					for (const [light, dark] of chips) {
						expect([light.mode, dark.mode]).toEqual(['light', 'dark']);
						expect(dark.top).toBe(light.top);
						expect(dark.left).toBeGreaterThan(light.left);
					}
				} finally {
					await page.close();
				}
			}, 60000);
		}
	}
});

describe('the color pages on a phone', () => {
	for (const path of pages) {
		it(`${path} does not scroll sideways at 360`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 360, height: 760 });
			try {
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

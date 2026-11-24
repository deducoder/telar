import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildPlayground } from './playground/build';

const here = fileURLToPath(new URL('./browser/', import.meta.url));
const names = (dir: string) => readdirSync(join(here, dir)).filter((file) => file.endsWith('.svelte')).map((file) => file.replace('.svelte', ''));
const fixtures = names('fixtures');
const scenarios = names('scenarios');
const device = scenarios.filter((name) => /export const device = \{/.test(readFileSync(join(here, 'scenarios', `${name}.svelte`), 'utf8')));

const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
let out: string;
let server: Server;
let browser: Browser;
let base: string;

beforeAll(async () => {
	out = mkdtempSync(join(tmpdir(), 'telar-playground-'));
	await buildPlayground(out);
	// A static server that knows nothing of Vite, the way Cloudflare Pages serves the folder.
	server = createServer((request, response) => {
		const path = new URL(request.url ?? '/', 'http://x').pathname;
		try {
			const body = readFileSync(join(out, path.endsWith('/') ? `${path}index.html` : path));
			response.writeHead(200, { 'content-type': types[extname(path || '.html')] ?? 'text/html' }).end(body);
		} catch {
			response.writeHead(404).end();
		}
	});
	await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
	base = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
	browser = await chromium.launch();
}, 120000);

afterAll(async () => {
	await browser?.close();
	server?.close();
	rmSync(out, { recursive: true, force: true });
});

describe('the scripts of the playground', () => {
	const scripts = JSON.parse(readFileSync(fileURLToPath(new URL('../../package.json', import.meta.url)), 'utf8')).scripts;

	it('build it into playground-dist and open the harness on the network for a phone', () => {
		expect(scripts['build:playground']).toMatch(/playground\/build\.ts playground-dist/);
		expect(scripts.playground).toMatch(/vite tests\/repo\/browser --host/);
	});
});

describe('the static playground', () => {
	it('is not indexed by search engines', () => {
		expect(readFileSync(join(out, '_headers'), 'utf8')).toMatch(/X-Robots-Tag:\s*noindex/);
	});

	it('refers to its own files by relative paths, so it opens from any address', () => {
		const html = readFileSync(join(out, 'index.html'), 'utf8');
		expect(html).toMatch(/(src|href)="\.\/assets\//);
		expect(html).not.toMatch(/(src|href)="\//);
	});

});

describe('the home of the playground, on a phone', () => {
	const pieces: string[] = JSON.parse(readFileSync(join(here, '..', '..', '..', 'styles', 'pieces.json'), 'utf8'));
	const links = [...fixtures, ...scenarios];

	async function openHome(scheme: 'light' | 'dark' = 'light') {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, hasTouch: true });
		const page = await context.newPage();
		await page.goto(base);
		await page.waitForSelector('html[data-ready="1"]');
		return { page, context };
	}

	it('fills the screen of the phone: cover viewport, nothing wider than the screen', async () => {
		const { page, context } = await openHome();
		try {
			expect(await page.getAttribute('meta[name="viewport"]', 'content')).toContain('viewport-fit=cover');
			expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await context.close();
		}
	}, 60000);

	it('lists every fixture and every scenario, and the ones for the device first and marked', async () => {
		const { page, context } = await openHome();
		try {
			const hrefs = await page.$$eval('a.t-row', (rows) => rows.map((row) => row.getAttribute('href')));
			for (const name of links) expect(hrefs.filter((href) => href?.startsWith(`?fixture=${name}&`) || href?.startsWith(`?scenario=${name}&`)), name).toHaveLength(1);
			const marked = await page.$$eval('a.t-row:has(.t-badge)', (rows) => rows.map((row) => row.getAttribute('href')?.split('&')[0]));
			expect(marked.sort()).toEqual(device.map((name) => `?scenario=${name}`).sort());
			expect(await page.$$eval('h2', (heads) => heads.map((head) => head.textContent))).toEqual(['En el iPhone', 'Piezas', 'Escenarios', 'Fixtures']);
			const first = await page.$eval('a.t-row', (row) => row.getAttribute('href')?.split('&')[0]);
			expect(device.map((name) => `?scenario=${name}`)).toContain(first);
		} finally {
			await context.close();
		}
	}, 60000);

	it('filters the rows by what is typed, and brings them back when it is cleared', async () => {
		const { page, context } = await openHome();
		try {
			const total = await page.locator('a.t-row').count();
			await page.fill('input[type="search"]', 'sheet');
			const texts = await page.$$eval('a.t-row', (rows) => rows.map((row) => `${row.textContent} ${row.getAttribute('href')}`.toLowerCase()));
			expect(texts.length).toBeGreaterThan(0);
			expect(texts.length).toBeLessThan(total);
			for (const text of texts) expect(text).toContain('sheet');
			await page.fill('input[type="search"]', '');
			expect(await page.locator('a.t-row').count()).toBe(total);
		} finally {
			await context.close();
		}
	}, 60000);

	it('changes the theme from the button, keeps it after a reload and passes it to what it opens', async () => {
		const { page, context } = await openHome('light');
		try {
			await page.click('button[aria-label="Cambiar a oscuro"]');
			expect(await page.getAttribute('.telar', 'data-theme')).toBe('dark');
			await page.reload();
			await page.waitForSelector('html[data-ready="1"]');
			expect(await page.getAttribute('.telar', 'data-theme')).toBe('dark');
			expect(await page.locator('button[aria-label="Cambiar a claro"]').count()).toBe(1);
			expect(await page.getAttribute('a.t-row', 'href')).toContain('theme=dark');
		} finally {
			await context.close();
		}
	}, 60000);

	it('follows the system the first time', async () => {
		const { page, context } = await openHome('dark');
		try {
			expect(await page.locator('button[aria-label="Cambiar a claro"]').count()).toBe(1);
			expect(await page.getAttribute('a.t-row', 'href')).toContain('theme=dark');
			// The surface is the one of a .telar that asks for dark, not the light one
			const surface = (attribute: string) =>
				page.evaluate((mode) => {
					const probe = document.createElement('div');
					probe.className = 'telar';
					if (mode) probe.dataset.theme = mode;
					document.body.append(probe);
					const value = getComputedStyle(probe).getPropertyValue('--surface');
					probe.remove();
					return value;
				}, attribute);
			expect(await page.evaluate(() => getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--surface'))).toBe(await surface('dark'));
			expect(await surface('dark')).not.toBe(await surface('light'));
		} finally {
			await context.close();
		}
	}, 60000);

	it('is made only of Telar pieces', async () => {
		const { page, context } = await openHome();
		try {
			const used = await page.evaluate(() => [...new Set([...document.querySelectorAll('#app [class]')].flatMap((el) => [...el.classList]).filter((name) => name.startsWith('t-')))]);
			expect(used.length).toBeGreaterThan(0);
			for (const name of used) expect(pieces, name).toContain(name);
		} finally {
			await context.close();
		}
	}, 60000);
});

describe('the page of a scenario for the device', () => {
	const source = (name: string) => readFileSync(join(here, 'scenarios', `${name}.svelte`), 'utf8');
	const steps = (name: string) => [...(source(name).match(/steps: \[([\s\S]*?)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((step) => step[1]);
	const title = (name: string) => source(name).match(/title: '([^']+)'/)![1];

	async function openScenario(name: string, scheme: 'light' | 'dark' = 'light') {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, hasTouch: true });
		const page = await context.newPage();
		await page.goto(`${base}?scenario=${name}`);
		await page.waitForSelector('html[data-ready="1"]');
		return { page, context };
	}

	it('is reached from its row in the home', async () => {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
		const page = await context.newPage();
		try {
			await page.goto(base);
			await page.waitForSelector('html[data-ready="1"]');
			await page.click('a.t-row[href^="?scenario=NavigatedSheet&"]');
			await page.waitForSelector('ol li');
			expect(await page.textContent('h1')).toBe(title('NavigatedSheet'));
		} finally {
			await context.close();
		}
	}, 60000);

	it('says what to review, in numbered steps, and opens the scenario with a block button', async () => {
		for (const name of device) {
			const { page, context } = await openScenario(name);
			try {
				expect(await page.textContent('h1'), name).toBe(title(name));
				expect(await page.$$eval('ol li', (items) => items.map((item) => item.textContent!.replace(/^\d+/, '').trim())), name).toEqual(steps(name));
				expect(await page.$$eval('ol li b', (marks) => marks.map((mark) => mark.textContent)), name).toEqual(steps(name).map((_, i) => String(i + 1)));
				const open = page.locator('a.t-btn.t-btn--primary.t-btn--block');
				expect(await open.textContent(), name).toBe('Abrir escenario');
				expect(await open.getAttribute('href'), name).toBe(`?fixture=${name}&theme=light`);
				expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), name).toBe(true);
			} finally {
				await context.close();
			}
		}
	}, 120000);

	it('opens the scenario on the whole screen, and going back returns to the steps', async () => {
		const { page, context } = await openScenario('LongPageLayers');
		try {
			await page.click('a.t-btn--primary');
			await page.waitForSelector('html[data-ready="1"] .t-sheet');
			expect(await page.locator('ol').count()).toBe(0);
			await page.goBack();
			await page.waitForSelector('ol li');
			expect(await page.textContent('h1')).toBe(title('LongPageLayers'));
		} finally {
			await context.close();
		}
	}, 60000);

	it('goes back to the home from its arrow and changes the theme from its button, passing it to the scenario', async () => {
		const { page, context } = await openScenario('NavigatedSheet');
		try {
			await page.click('button[aria-label="Cambiar a oscuro"]');
			expect(await page.getAttribute('a.t-btn--primary', 'href')).toBe('?fixture=NavigatedSheet&theme=dark');
			await page.click('a[aria-label="Regresar"]');
			await page.waitForSelector('input[type="search"]');
			expect(await page.getAttribute('.telar', 'data-theme')).toBe('dark');
		} finally {
			await context.close();
		}
	}, 60000);

	it('says so when the scenario does not exist, and leaves a way back', async () => {
		const { page, context } = await openScenario('Nothing');
		try {
			expect(await page.textContent('main, .page')).toContain('No hay un escenario llamado Nothing');
			expect(await page.locator('a[aria-label="Regresar"]').count()).toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);
});

describe('the pieces of the playground, with every state named', () => {
	const dir = join(here, '..', 'playground', 'pieces');
	const pieceNames = (() => {
		try {
			return readdirSync(dir).filter((file) => file.endsWith('.svelte')).map((file) => file.replace('.svelte', ''));
		} catch {
			return [];
		}
	})();
	const meta = (name: string) => {
		const source = readFileSync(join(dir, `${name}.svelte`), 'utf8');
		const block = source.match(/export const piece = \{([\s\S]*?)\n\t\};/)![1];
		return { title: block.match(/title: '([^']+)'/)![1], states: [...(block.match(/states: \[([\s\S]*?)\]/)![1]).matchAll(/'([^']+)'/g)].map((state) => state[1]) };
	};
	const pieces: string[] = JSON.parse(readFileSync(join(here, '..', '..', '..', 'styles', 'pieces.json'), 'utf8'));

	async function openPiece(name: string, scheme: 'light' | 'dark' = 'light') {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, hasTouch: true });
		const page = await context.newPage();
		await page.goto(`${base}?piece=${name}`);
		await page.waitForSelector('html[data-ready="1"]');
		return { page, context };
	}

	it('has at least the switch', () => {
		expect(pieceNames).toContain('Switch');
	});

	it('lists every piece in the home, with how many states it has', async () => {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
		const page = await context.newPage();
		try {
			await page.goto(base);
			await page.waitForSelector('html[data-ready="1"]');
			for (const name of pieceNames) {
				const row = page.locator(`a.t-row[href^="?piece=${name}&"]`);
				expect(await row.count(), name).toBe(1);
				expect(await row.textContent(), name).toContain(`${meta(name).states.length} estados`);
			}
		} finally {
			await context.close();
		}
	}, 60000);

	it('shows a name above each state, the ones the piece declares and no others', async () => {
		for (const name of pieceNames) {
			const { page, context } = await openPiece(name);
			try {
				expect(await page.textContent('h1'), name).toBe(meta(name).title);
				expect(await page.$$eval('[data-state]', (els) => els.map((el) => el.getAttribute('data-state'))), name).toEqual(meta(name).states);
				expect(await page.$$eval('[data-state] > span', (els) => els.map((el) => el.textContent)), name).toEqual(meta(name).states);
			} finally {
				await context.close();
			}
		}
	}, 120000);

	it('filters by state from its pills and brings all of them back with Todos', async () => {
		const { page, context } = await openPiece('Switch');
		try {
			const states = meta('Switch').states;
			expect(await page.$$eval('.t-pill', (pills) => pills.map((pill) => pill.textContent))).toEqual(['Todos', ...states]);
			expect(await page.getAttribute('.t-pill', 'aria-pressed')).toBe('true');
			await page.click(`.t-pill:has-text("${states[1]}")`);
			expect(await page.$$eval('[data-state]', (els) => els.map((el) => el.getAttribute('data-state')))).toEqual([states[1]]);
			await page.click('.t-pill:has-text("Todos")');
			expect(await page.locator('[data-state]').count()).toBe(states.length);
		} finally {
			await context.close();
		}
	}, 60000);

	it('draws the states of the switch for real: on is checked, blocked is disabled, focus and hover are forced', async () => {
		const { page, context } = await openPiece('Switch');
		try {
			const on = (state: string, selector: string) => page.locator(`[data-state="${state}"] ${selector}`).count();
			expect(await on('Encendido', 'input.t-switch:checked'), 'Encendido').toBe(1);
			expect(await on('Apagado', 'input.t-switch:not(:checked):not(:disabled)'), 'Apagado').toBe(1);
			expect(await on('Apagado deshabilitado', 'input.t-switch:disabled:not(:checked)'), 'Apagado deshabilitado').toBe(1);
			expect(await on('Encendido deshabilitado', 'input.t-switch:disabled:checked'), 'Encendido deshabilitado').toBe(1);
			expect(await on('Apagado con foco', 'input.t-switch.is-focus'), 'foco').toBe(1);
			expect(await on('Apagado con hover', 'input.t-switch.is-hover'), 'hover').toBe(1);
			expect(await on('Encendido con hover', 'input.t-switch.is-hover:checked'), 'hover encendido').toBe(1);
			expect(await on('En una fila', 'label.t-line input.t-switch'), 'en una fila').toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);

	it('draws the states of check and radio for real, one per state name', async () => {
		const { page, context } = await openPiece('CheckRadio');
		try {
			const has = (state: string, selector: string) => page.locator(`[data-state="${state}"] ${selector}`).count();
			for (const [kind, type] of [['Check', 'check'], ['Radio', 'radio']] as const) {
				expect(await has(`${kind} normal`, `input.t-${type}:not(:checked):not(:disabled)`), `${kind} normal`).toBe(1);
				expect(await has(`${kind} marcado`, `input.t-${type}:checked:not(:disabled)`), `${kind} marcado`).toBe(1);
				expect(await has(`${kind} con hover`, `input.t-${type}.is-hover`), `${kind} hover`).toBe(1);
				expect(await has(`${kind} con foco`, `input.t-${type}.is-focus`), `${kind} foco`).toBe(1);
				expect(await has(`${kind} deshabilitado`, `input.t-${type}:disabled:not(:checked)`), `${kind} deshabilitado`).toBe(1);
				expect(await has(`${kind} marcado deshabilitado`, `input.t-${type}:disabled:checked`), `${kind} marcado deshabilitado`).toBe(1);
			}
		} finally {
			await context.close();
		}
	}, 60000);

	it('draws the states of the choice row for real: selected, hover and off', async () => {
		const { page, context } = await openPiece('Choice');
		try {
			const has = (state: string, selector: string) => page.locator(`[data-state="${state}"] ${selector}`).count();
			expect(await has('Normal', 'label.t-choice:not(.is-hover):not(.is-off):not(:has(input:checked))'), 'Normal').toBe(1);
			expect(await has('Seleccionada', 'label.t-choice:has(input:checked)'), 'Seleccionada').toBe(1);
			expect(await has('Con hover', 'label.t-choice.is-hover'), 'Con hover').toBe(1);
			expect(await has('Apagada', 'label.t-choice.is-off:has(input:disabled)'), 'Apagada').toBe(1);
			expect(await has('Con precio', 'label.t-choice .x'), 'Con precio').toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);

	it('draws every state of every button variant for real', async () => {
		const { page, context } = await openPiece('Button');
		try {
			const variants = [['Primary', 't-btn--primary'], ['Secondary', 't-btn--secondary'], ['Text', 't-btn--text'], ['Destructive', 't-btn--destructive']] as const;
			const has = (state: string, selector: string) => page.locator(`[data-state="${state}"] ${selector}`).count();
			for (const [name, cls] of variants) {
				expect(await has(`${name} normal`, `button.t-btn.${cls}:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)`), `${name} normal`).toBe(1);
				expect(await has(`${name} con hover`, `button.t-btn.${cls}.is-hover`), `${name} hover`).toBe(1);
				expect(await has(`${name} presionado`, `button.t-btn.${cls}.is-active`), `${name} presionado`).toBe(1);
				expect(await has(`${name} con foco`, `button.t-btn.${cls}.is-focus`), `${name} foco`).toBe(1);
				expect(await has(`${name} apagado`, `button.t-btn.${cls}:disabled`), `${name} apagado`).toBe(1);
			}
			expect(await has('Primary ocupado', 'button.t-btn--primary.is-busy[aria-busy="true"] .t-spin'), 'ocupado').toBe(1);
			expect(await page.locator('[data-state="Primary ocupado"] button').textContent()).toContain('Guardando');
			expect(await has('Primary en bloque', 'button.t-btn--block'), 'bloque').toBe(1);
			expect(await has('Pequeño', 'button.t-btn--small'), 'pequeño').toBe(1);
			expect(await has('Con ícono', 'button.t-btn--icon .t-ico'), 'ícono').toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);

	it('draws the states of the icon button for real, each with the name the person would give it', async () => {
		const { page, context } = await openPiece('IconButton');
		try {
			const has = (state: string, selector: string) => page.locator(`[data-state="${state}"] ${selector}`).count();
			expect(await has('Normal', 'button.t-iconbtn[aria-label]:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)'), 'Normal').toBe(1);
			expect(await has('Con hover', 'button.t-iconbtn.is-hover'), 'hover').toBe(1);
			expect(await has('Presionado', 'button.t-iconbtn.is-active'), 'presionado').toBe(1);
			expect(await has('Con foco', 'button.t-iconbtn.is-focus'), 'foco').toBe(1);
			expect(await has('Apagado', 'button.t-iconbtn:disabled'), 'apagado').toBe(1);
			expect(await has('Plain normal', 'button.t-iconbtn.t-iconbtn--plain'), 'plain').toBe(1);
			expect(await has('Danger normal', 'button.t-iconbtn.t-iconbtn--danger'), 'danger').toBe(1);
			expect(await has('Solid normal', 'button.t-iconbtn.t-iconbtn--solid'), 'solid').toBe(1);
			expect(await has('Float normal', 'button.t-iconbtn.t-iconbtn--float'), 'float').toBe(1);
			expect(await has('Solid presionado', 'button.t-iconbtn--solid.is-active'), 'solid presionado').toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);

	it('draws the states of the pill for real: active is pressed, off is disabled', async () => {
		const { page, context } = await openPiece('Pill');
		try {
			const has = (state: string, selector: string) => page.locator(`[data-state="${state}"] ${selector}`).count();
			expect(await has('Normal', 'button.t-pill[aria-pressed="false"]:not(.is-hover):not(:disabled)'), 'Normal').toBe(1);
			expect(await has('Activa', 'button.t-pill[aria-pressed="true"]'), 'Activa').toBe(1);
			expect(await has('Con hover', 'button.t-pill.is-hover'), 'Con hover').toBe(1);
			expect(await has('Apagada', 'button.t-pill:disabled'), 'Apagada').toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);

	it('draws the states of the field for real, each one labelled for whoever fills it', async () => {
		const { page, context } = await openPiece('Field');
		try {
			const has = (state: string, selector: string) => page.locator(`[data-state="${state}"] ${selector}`).count();
			expect(await has('Normal', '.t-field label.t-label + input.t-input:not(.is-focus):not(.is-error):not(:disabled)'), 'Normal').toBe(1);
			expect(await has('Enfocado', 'input.t-input.is-focus'), 'Enfocado').toBe(1);
			expect(await has('Con valor', 'input.t-input[value]'), 'Con valor').toBe(1);
			expect(await has('Con error', 'input.t-input.is-error[aria-invalid="true"]'), 'error').toBe(1);
			expect(await has('Con error', '.t-help.t-help--error'), 'ayuda de error').toBe(1);
			expect(await has('Apagado', 'input.t-input:disabled'), 'Apagado').toBe(1);
			expect(await has('Con prefijo', '.t-affix .pre + input.t-input'), 'prefijo').toBe(1);
			expect(await has('Con ícono', '.t-affix > .t-ico + input.t-input'), 'ícono').toBe(1);
			expect(await has('Con botón al final', '.t-affix--end input.t-input ~ button.t-fieldbtn[aria-label]'), 'botón').toBe(1);
			expect(await has('Área de texto', 'textarea.t-input.t-area'), 'área').toBe(1);
			expect(await has('Con ayuda', '.t-help:not(.t-help--error)'), 'ayuda').toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);

	it('fits a phone in both themes and is made only of Telar pieces', async () => {
		for (const name of pieceNames) {
			for (const scheme of ['light', 'dark'] as const) {
				const { page, context } = await openPiece(name, scheme);
				try {
					expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} ${scheme}`).toBe(true);
					const used = await page.evaluate(() => [...new Set([...document.querySelectorAll('#app [class]')].flatMap((el) => [...el.classList]).filter((cls) => cls.startsWith('t-')))]);
					for (const cls of used) expect(pieces, `${name} ${cls}`).toContain(cls);
				} finally {
					await context.close();
				}
			}
		}
	}, 180000);
});

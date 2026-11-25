import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer as createViteServer } from 'vite';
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

	it('serve the pieces when vite opens the harness by itself, with the Svelte plugin of its own folder', async () => {
		// `npm run playground` is `vite tests/repo/browser`: whatever configures Svelte has to be found from that folder
		const server = await createViteServer({ root: here, logLevel: 'silent', server: { middlewareMode: true } });
		try {
			const result = await server.transformRequest(`/@fs${join(here, '..', 'playground', 'pieces', 'Pill.svelte')}`);
			expect(result?.code).toContain('aria-pressed');
		} finally {
			await server.close();
		}
	}, 60000);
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

	it('keeps the pages of the manual out of the file every address loads: they come only with ?doc', () => {
		const html = readFileSync(join(out, 'index.html'), 'utf8');
		const entry = html.match(/src="\.\/(assets\/[^"]+\.js)"/)![1];
		const code = readFileSync(join(out, entry), 'utf8');
		expect(code).not.toContain('Esta página se escribe pronto');
		expect(code).not.toContain('Telar es el sistema de diseño');
		expect(code).not.toContain('Documentación');
	});

	it('opens a page of the manual from its address, the way a static server gives it', async () => {
		const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
		try {
			const page = await context.newPage();
			await page.goto(`${base}?doc=foundations/radius&theme=light`);
			await page.waitForSelector('html[data-ready="1"]');
			expect(await page.textContent('h1')).toBe('Radius');
		} finally {
			await context.close();
		}
	}, 60000);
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
			expect(await page.$$eval('h2', (heads) => heads.map((head) => head.textContent))).toEqual(['On the iPhone', 'Pieces', 'Scenarios', 'Fixtures']);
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
			await page.click('button[aria-label="Switch to dark"]');
			expect(await page.getAttribute('.telar', 'data-theme')).toBe('dark');
			await page.reload();
			await page.waitForSelector('html[data-ready="1"]');
			expect(await page.getAttribute('.telar', 'data-theme')).toBe('dark');
			expect(await page.locator('button[aria-label="Switch to light"]').count()).toBe(1);
			expect(await page.getAttribute('a.t-row', 'href')).toContain('theme=dark');
		} finally {
			await context.close();
		}
	}, 60000);

	it('opens in the theme the address asks for, even on a device that has chosen nothing and follows the light system', async () => {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });
		const page = await context.newPage();
		try {
			for (const query of ['', '?piece=Switch', '?scenario=NavigatedSheet']) {
				await page.goto(`${base}${query}${query ? '&' : '?'}theme=dark`);
				await page.waitForSelector('html[data-ready="1"]');
				expect(await page.getAttribute('.telar', 'data-theme'), query || 'home').toBe('dark');
				await page.evaluate(() => localStorage.clear());
			}
			await page.goto(`${base}?theme=nonsense`);
			await page.waitForSelector('html[data-ready="1"]');
			expect(await page.getAttribute('.telar', 'data-theme'), 'a theme that is not one is ignored').not.toBe('dark');
		} finally {
			await context.close();
		}
	}, 60000);

	it('uses the theme of an address for that view only: it does not save it, and the button takes it out of the address', async () => {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });
		const page = await context.newPage();
		try {
			await page.goto(`${base}?theme=dark`);
			await page.waitForSelector('html[data-ready="1"]');
			expect(await page.getAttribute('.telar', 'data-theme')).toBe('dark');
			expect(await page.evaluate(() => localStorage.getItem('telar-playground-theme'))).toBeNull();
			expect(await page.getAttribute('a.t-btn[href^="?doc=start"]', 'href')).toBe('?doc=start&theme=dark');
			await page.click('button[aria-label="Switch to light"]');
			expect(await page.evaluate(() => localStorage.getItem('telar-playground-theme'))).toBe('light');
			expect(page.url()).not.toContain('theme=');
			await page.reload();
			await page.waitForSelector('html[data-ready="1"]');
			expect(await page.locator('button[aria-label="Switch to dark"]').count()).toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);

	it('follows the system the first time', async () => {
		const { page, context } = await openHome('dark');
		try {
			expect(await page.locator('button[aria-label="Switch to light"]').count()).toBe(1);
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

	it('links to the manual, and the link carries the theme only when the view asked for one', async () => {
		const { page, context } = await openHome('dark');
		try {
			const link = page.locator('a.t-btn[href^="?doc=start"]');
			expect(await link.textContent()).toBe('Open the manual');
			// The system is dark and nothing is asked: the link does not carry the mode, the manual finds it the same way
			expect(await link.getAttribute('href')).toBe('?doc=start');
			await link.click();
			await page.waitForURL(/doc=start/);
			await page.waitForSelector('html[data-ready="1"]');
			expect(await page.textContent('h1')).toBe('Start');
			// Nothing is chosen, so the manual leaves the mode to the dark system, and its button offers the light one
			expect(await page.locator('button[aria-label="Usar tema claro"]').count()).toBe(1);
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
				expect(await open.textContent(), name).toBe('Open scenario');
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
			await page.click('button[aria-label="Switch to dark"]');
			expect(await page.getAttribute('a.t-btn--primary', 'href')).toBe('?fixture=NavigatedSheet&theme=dark');
			await page.click('a[aria-label="Back"]');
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
			expect(await page.locator('a[aria-label="Back"]').count()).toBe(1);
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

	it('has a gallery for every piece drawn so far', () => {
		const drawn = [
			'Switch', 'CheckRadio', 'Choice', 'Button', 'IconButton', 'Pill', 'Field',
			'Icon', 'Link', 'Badge', 'Skeleton', 'Meter', 'Steps', 'Empty', 'Notice',
			'Card', 'CardAct', 'CardSell', 'Row', 'RowSell', 'GroupLine', 'DescriptionList', 'LineItems', 'SectionHead', 'PageHead', 'Footer',
			'TextArea', 'PasswordField', 'Stepper', 'NumberPair', 'RangeField', 'CodeInput', 'CodeDisplay', 'MultiChoice', 'OptionGroup', 'Days', 'Upload', 'Disclosure',
			'Identity', 'LazyImage', 'TimeLeft', 'Tracker', 'WalletButton', 'PubHead', 'ScrollBack', 'Fab', 'TabBar', 'SummaryBar', 'WeekView',
			'Tooltip', 'Toast', 'Dialog', 'Menu', 'ActionSheet', 'Sheet',
			'Sortable', 'SortableLinks', 'EditableList', 'OptionalList', 'FlowScreen', 'Scanner', 'SidePanel', 'OnThisPage'
		];
		expect(drawn.filter((name) => !pieceNames.includes(name))).toEqual([]);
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
				expect(await row.textContent(), name).toContain(`${meta(name).states.length} states`);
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
				expect(await page.$$eval('[data-state] > span:first-child', (els) => els.map((el) => el.textContent)), name).toEqual(meta(name).states);
			} finally {
				await context.close();
			}
		}
	}, 120000);

	it('filters by state from its pills and brings all of them back with All', async () => {
		const { page, context } = await openPiece('Switch');
		try {
			const states = meta('Switch').states;
			expect(await page.$$eval('.t-pill', (pills) => pills.map((pill) => pill.textContent))).toEqual(['All', ...states]);
			expect(await page.getAttribute('.t-pill', 'aria-pressed')).toBe('true');
			await page.click(`.t-pill:has-text("${states[1]}")`);
			expect(await page.$$eval('[data-state]', (els) => els.map((el) => el.getAttribute('data-state')))).toEqual([states[1]]);
			await page.click('.t-pill:has-text("All")');
			expect(await page.locator('[data-state]').count()).toBe(states.length);
		} finally {
			await context.close();
		}
	}, 60000);

	it('draws every state of every piece for real: each one has a check that holds inside its own state', async () => {
		for (const name of pieceNames) {
			const { page, context } = await openPiece(name);
			try {
				const info = await page.evaluate(() => (window as unknown as { __piece: { states: string[]; checks?: Record<string, string>; opens?: Record<string, string> } }).__piece);
				expect(Object.keys(info.checks ?? {}), `${name}: a check for each state, in the order of the states`).toEqual(info.states);
				for (const state of Object.keys(info.opens ?? {})) expect(info.states, `${name}: opens names a state`).toContain(state);
				for (const state of info.states) {
					const inside = page.locator(`[data-state="${state}"]`);
					const opener = info.opens?.[state];
					// A state that is a window of its own width (an iframe) names the frame and, after `>>>`, what must exist inside it
					const [frame, within] = info.checks![state].split(' >>> ');
					const found = within ? inside.frameLocator(frame).locator(within) : inside.locator(info.checks![state]);
					if (within) await found.first().waitFor({ state: 'attached', timeout: 10000 });
					if (opener) {
						// A layer opens with a real tap, is checked while open and closes with Escape
						await inside.locator(opener).first().click();
						await found.first().waitFor({ state: 'attached', timeout: 3000 });
					}
					expect(await found.count(), `${name} · ${state}: ${info.checks![state]}`).toBeGreaterThan(0);
					if (opener) {
						await page.keyboard.press('Escape');
						await page.waitForTimeout(450);
					}
				}
			} finally {
				await context.close();
			}
		}
	}, 600000);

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

import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer as createViteServer } from 'vite';
import { buildPlayground } from './build';
import { scratchDir } from '../guard/scratch';

const here = fileURLToPath(new URL('../browser/', import.meta.url));
const names = (dir: string) => readdirSync(join(here, dir)).filter((file) => file.endsWith('.svelte')).map((file) => file.replace('.svelte', ''));
const device = names('scenarios').filter((name) => /export const device = \{/.test(readFileSync(join(here, 'scenarios', `${name}.svelte`), 'utf8')));

const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
let out: string;
let server: Server;
let browser: Browser;
let base: string;

beforeAll(async () => {
	out = scratchDir('playground');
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

describe('the pages of the playground while they load', () => {
	it('keep in the build the script that paints the theme, before the stylesheet of the families', () => {
		const html = readFileSync(join(out, 'index.html'), 'utf8');
		const script = html.indexOf("localStorage.getItem('telar-playground-theme')");
		expect(script).toBeGreaterThan(-1);
		expect(script).toBeLessThan(html.indexOf('rel="stylesheet"'));
	});
});

describe('the scripts of the playground', () => {
	const scripts = JSON.parse(readFileSync(fileURLToPath(new URL('../../package.json', import.meta.url)), 'utf8')).scripts;

	it('build it into playground-dist and open the harness on the network for a phone', () => {
		expect(scripts['build:playground']).toMatch(/playground\/build\.ts playground-dist/);
		expect(scripts.playground).toMatch(/vite tests\/browser --host/);
	});

	it('serve the pieces when vite opens the harness by itself, with the Svelte plugin of its own folder', async () => {
		// `npm run playground` is `vite tests/browser`: whatever configures Svelte has to be found from that folder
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

describe('the root of the playground, on a phone', () => {
	const pieces: string[] = Object.keys(JSON.parse(readFileSync(join(here, '..', '..', 'styles', 'pieces.json'), 'utf8')));

	async function openRoot(scheme: 'light' | 'dark' = 'light', query = '') {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, hasTouch: true });
		const page = await context.newPage();
		await page.goto(`${base}${query}`);
		await page.waitForSelector('html[data-ready="1"]');
		return { page, context };
	}

	it('opens the Start page of the manual, the very page ?doc=start draws, in the theme the address asks for', async () => {
		for (const [root, start] of [['', '?doc=start'], ['?theme=dark', '?doc=start&theme=dark']]) {
			const { page, context } = await openRoot('light', root);
			try {
				expect(await page.textContent('h1'), root || 'root').toBe('Start');
				const drawn = await page.innerHTML('#app');
				const theme = await page.getAttribute('.telar', 'data-theme');
				// The address stays the root: nothing is rewritten, so the root is still the address to share
				expect(new URL(page.url()).search, root || 'root').toBe(root);
				await page.goto(`${base}${start}`);
				await page.waitForSelector('html[data-ready="1"]');
				expect(drawn, root || 'root').toBe(await page.innerHTML('#app'));
				expect(theme, root || 'root').toBe(await page.getAttribute('.telar', 'data-theme'));
			} finally {
				await context.close();
			}
		}
	}, 60000);

	it('fills the screen of the phone: cover viewport, nothing wider than the screen', async () => {
		const { page, context } = await openRoot();
		try {
			expect(await page.getAttribute('meta[name="viewport"]', 'content')).toContain('viewport-fit=cover');
			expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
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
				expect(await page.getAttribute('.telar', 'data-theme'), query || 'root').toBe('dark');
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
		const { page, context } = await openRoot('light', '?theme=dark');
		try {
			expect(await page.getAttribute('.telar', 'data-theme')).toBe('dark');
			expect(await page.evaluate(() => localStorage.getItem('telar-playground-theme'))).toBeNull();
			expect(await page.getAttribute('a.t-topbar-brand', 'href')).toBe('?doc=start&theme=dark');
			await page.click('button[aria-label="Usar tema claro"]');
			// The page changes inside a view transition, a frame after the press
			await page.waitForFunction(() => localStorage.getItem('telar-playground-theme') === 'light');
			expect(page.url()).not.toContain('theme=');
			await page.reload();
			await page.waitForSelector('html[data-ready="1"]');
			expect(await page.locator('button[aria-label="Usar tema oscuro"]').count()).toBe(1);
		} finally {
			await context.close();
		}
	}, 60000);

	it('follows the system the first time', async () => {
		const { page, context } = await openRoot('dark');
		try {
			expect(await page.locator('button[aria-label="Usar tema claro"]').count()).toBe(1);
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
		const { page, context } = await openRoot();
		try {
			const used = await page.evaluate(() => [...new Set([...document.querySelectorAll('#app [class]')].flatMap((el) => [...el.classList]).filter((name) => name.startsWith('t-')))]);
			expect(used.length).toBeGreaterThan(0);
			for (const name of used) expect(pieces, name).toContain(name);
		} finally {
			await context.close();
		}
	}, 60000);

	it('leaves every other address as it was: a fixture, a piece, a scenario, a page of the manual and a screen of an example', async () => {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
		const page = await context.newPage();
		try {
			const opens: [string, string][] = [
				['?fixture=LongPageLayers&theme=light', '.t-sheet'],
				['?piece=Switch', 'h1:text-is("Switch")'],
				['?scenario=NavigatedSheet', 'ol li'],
				['?doc=foundations/radius', 'h1:text-is("Radius")'],
				['?screen=components/selection/switch', '[aria-label="Volver"]']
			];
			for (const [query, shown] of opens) {
				await page.goto(`${base}${query}`);
				// Attached, not visible: the layers of LongPageLayers fix the body, and that leaves `html` with no height
				await page.waitForSelector('html[data-ready="1"]', { state: 'attached' });
				expect(await page.locator(shown).count(), query).toBeGreaterThan(0);
				expect(await page.locator('h1:text-is("Start")').count(), query).toBe(0);
			}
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

	it('goes back to the root, the start of the manual, from its arrow and changes the theme from its button, passing it to the scenario', async () => {
		const { page, context } = await openScenario('NavigatedSheet');
		try {
			await page.click('button[aria-label="Switch to dark"]');
			// The page changes inside a view transition, a frame after the press
			await page.waitForSelector('a.t-btn--primary[href="?fixture=NavigatedSheet&theme=dark"]');
			expect(await page.getAttribute('a.t-btn--primary', 'href')).toBe('?fixture=NavigatedSheet&theme=dark');
			await page.click('a[aria-label="Back"]');
			await page.waitForSelector('h1:text-is("Start")');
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
	const pieces: string[] = Object.keys(JSON.parse(readFileSync(join(here, '..', '..', 'styles', 'pieces.json'), 'utf8')));

	async function openPiece(name: string, scheme: 'light' | 'dark' = 'light') {
		const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, hasTouch: true });
		const page = await context.newPage();
		await page.goto(`${base}?piece=${name}`);
		await page.waitForSelector('html[data-ready="1"]');
		return { page, context };
	}

	it('has a gallery for every piece drawn so far', () => {
		const drawn = [
			'Switch', 'CheckRadio', 'Checkbox', 'Choice', 'ChoiceRow', 'Button', 'CopyButton', 'IconButton', 'Pill', 'Field',
			'Icon', 'Link', 'Badge', 'Skeleton', 'Meter', 'Progress', 'Steps', 'Breadcrumbs', 'Pagination', 'Empty', 'Notice',
			'Card', 'CardAct', 'CardSell', 'Row', 'RowSell', 'GroupLine', 'DescriptionList', 'LineItems', 'SectionHead', 'PageHead', 'Footer', 'Place', 'DetailPrice', 'PageDots',
			'TextArea', 'PasswordField', 'Stepper', 'NumberPair', 'DatePicker', 'TimePicker', 'Autocomplete', 'RangeField', 'CodeInput', 'CodeDisplay', 'QrCode', 'MultiChoice', 'OneChoice', 'OptionGroup', 'Days', 'Upload', 'Disclosure',
			'Identity', 'LazyImage', 'TimeLeft', 'Tracker', 'WalletButton', 'PubHead', 'ScrollBack', 'TabBar', 'Tabs', 'LinkSelector', 'SummaryBar', 'WeekView',
			'Tooltip', 'Toast', 'Dialog', 'Menu', 'ActionSheet', 'Sheet',
			'Sortable', 'SortableLinks', 'EditableList', 'SwipeRemove', 'OptionalList', 'FlowScreen', 'Scanner', 'SidePanel', 'OnThisPage', 'CommandPalette'
		];
		expect(drawn.filter((name) => !pieceNames.includes(name))).toEqual([]);
	});

	// Each piece is opened once and every check of the gallery runs on it: opening the pages is what takes the time
	it('opens every piece once: its name and its states, a phone it fits, only Telar pieces and a real check for each state', async () => {
		for (const name of pieceNames) {
			const { page, context } = await openPiece(name);
			try {
				// A name above each state, the ones the piece declares and no others
				expect(await page.textContent('h1'), name).toBe(meta(name).title);
				expect(await page.$$eval('[data-state]', (els) => els.map((el) => el.getAttribute('data-state'))), name).toEqual(meta(name).states);
				expect(await page.$$eval('[data-state] > span:first-child', (els) => els.map((el) => el.textContent)), name).toEqual(meta(name).states);
				// It fits a phone and is made only of Telar pieces
				expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name}: fits the phone`).toBe(true);
				const used = await page.evaluate(() => [...new Set([...document.querySelectorAll('#app [class]')].flatMap((el) => [...el.classList]).filter((cls) => cls.startsWith('t-')))]);
				for (const cls of used) expect(pieces, `${name} ${cls}`).toContain(cls);
				// Every state is drawn for real: each one has a check that holds inside its own state
				const info = await page.evaluate(() => (window as unknown as { __piece: { states: string[]; checks?: Record<string, string>; opens?: Record<string, string>; wideChecks?: Record<string, string> } }).__piece);
				expect(Object.keys(info.checks ?? {}), `${name}: a check for each state, in the order of the states`).toEqual(info.states);
				for (const state of Object.keys(info.opens ?? {})) expect(info.states, `${name}: opens names a state`).toContain(state);
				for (const state of Object.keys(info.wideChecks ?? {})) expect(Object.keys(info.opens ?? {}), `${name}: wideChecks names a state that opens`).toContain(state);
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
});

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
			for (const name of links) expect(hrefs.filter((href) => href?.startsWith(`?fixture=${name}&`)), name).toHaveLength(1);
			const marked = await page.$$eval('a.t-row:has(.t-badge)', (rows) => rows.map((row) => row.getAttribute('href')?.split('&')[0]));
			expect(marked.sort()).toEqual(device.map((name) => `?fixture=${name}`).sort());
			expect(await page.$$eval('h2', (heads) => heads.map((head) => head.textContent))).toEqual(['En el iPhone', 'Escenarios', 'Fixtures']);
			const first = await page.$eval('a.t-row', (row) => row.getAttribute('href')?.split('&')[0]);
			expect(device.map((name) => `?fixture=${name}`)).toContain(first);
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

	it('opens a scenario from its row', async () => {
		const { page, context } = await openHome();
		try {
			await page.click('a.t-row[href^="?fixture=LongPageLayers&"]');
			await page.waitForSelector('html[data-ready="1"] .t-sheet');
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

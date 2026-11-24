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

	it('has an index page that links every fixture and every scenario, and marks the ones for the device', async () => {
		const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
		try {
			await page.goto(base);
			await page.waitForSelector('html[data-ready="1"]');
			const links = await page.$$eval('a[href^="?fixture="]', (anchors) => anchors.map((a) => a.getAttribute('href')));
			for (const name of [...fixtures, ...scenarios]) expect(links, name).toContain(`?fixture=${name}`);
			const marked = await page.$$eval('a[data-device]', (anchors) => anchors.map((a) => a.getAttribute('href')));
			expect(marked.sort()).toEqual(device.map((name) => `?fixture=${name}`).sort());
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens a scenario from the index', async () => {
		const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
		try {
			await page.goto(base);
			await page.waitForSelector('html[data-ready="1"]');
			await page.click('a[href="?fixture=LongPageLayers"]');
			await page.waitForSelector('html[data-ready="1"] .t-sheet');
		} finally {
			await page.close();
		}
	}, 60000);
});

import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import { currentEngine } from './browser/harness';
import { THEME_KEY } from './playground/theme.svelte';

const root = fileURLToPath(new URL('./browser/', import.meta.url));
const tokens = JSON.parse(readFileSync(fileURLToPath(new URL('../../tokens/tokens.json', import.meta.url)), 'utf8'));
const brand = (name: string): string => tokens.color.brand.find((one: { name: string }) => one.name === name).value;
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;
const surface = { light: rgb(brand('papel')), dark: rgb(brand('tinta')) };
const nothing = 'rgba(0, 0, 0, 0)';

let server: ViteDevServer;
let browser: Browser;
let cache: string;

beforeAll(async () => {
	cache = mkdtempSync(join(tmpdir(), 'telar-boot-'));
	server = await createServer({ root, configFile: join(root, 'vite.config.ts'), logLevel: 'silent', cacheDir: cache, server: { port: 0, host: '127.0.0.1' } });
	await server.listen();
	browser = await (currentEngine() === 'webkit' ? webkit : chromium).launch();
}, 120000);

afterAll(async () => {
	await browser?.close();
	await server?.close();
	rmSync(cache, { recursive: true, force: true });
});

type Mode = 'light' | 'dark';

/** What the document looks like while the page loads: `main.ts` never arrives, so nothing of the manual has run. */
async function loading(address: string, { system, saved, blocked = false }: { system: Mode; saved?: string; blocked?: boolean }) {
	const context = await browser.newContext({ colorScheme: system });
	try {
		await context.addInitScript(
			({ key, value, blocked }) => {
				if (blocked) Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('blocked'); } });
				else if (value) localStorage.setItem(key, value);
			},
			{ key: THEME_KEY, value: saved, blocked }
		);
		const page = await context.newPage();
		await page.route(/\/main\.ts/, (route) => route.abort());
		await page.goto(`${server.resolvedUrls!.local[0]}${address}`);
		return await page.evaluate(() => ({ background: getComputedStyle(document.documentElement).backgroundColor, scheme: document.documentElement.style.colorScheme, drawn: document.getElementById('app')!.childElementCount }));
	} finally {
		await context.close();
	}
}

const shows = (mode: Mode) => ({ background: surface[mode], scheme: mode, drawn: 0 });

describe('a page of the manual while it loads', () => {
	for (const address of ['?doc=components/lists', '', '?piece=Button', '?scenario=none', '?screen=components/selection/switch']) {
		it(`has the background of the system when nothing was chosen (${address || 'the root'})`, async () => {
			expect(await loading(address, { system: 'dark' })).toEqual(shows('dark'));
			expect(await loading(address, { system: 'light' })).toEqual(shows('light'));
		});
	}

	it('keeps the theme the person chose when the system says the other one', async () => {
		expect(await loading('?doc=components/lists', { system: 'light', saved: 'dark' })).toEqual(shows('dark'));
		expect(await loading('?doc=components/lists', { system: 'dark', saved: 'light' })).toEqual(shows('light'));
	});

	it('puts the theme of the address over the choice and the system, and ignores a theme that is none', async () => {
		expect(await loading('?doc=start&theme=dark', { system: 'light', saved: 'light' })).toEqual(shows('dark'));
		expect(await loading('?doc=start&theme=blue', { system: 'light', saved: 'dark' })).toEqual(shows('dark'));
	});

	it('follows the system when what was saved cannot be read or is no theme', async () => {
		expect(await loading('?doc=start', { system: 'dark', blocked: true })).toEqual(shows('dark'));
		expect(await loading('?doc=start', { system: 'dark', saved: 'blue' })).toEqual(shows('dark'));
	});

	it('leaves a fixture as a product mounts it', async () => {
		expect(await loading('?fixture=Probe&theme=dark', { system: 'dark' })).toEqual({ background: nothing, scheme: '', drawn: 0 });
	});
});

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { chromium, type Browser, type BrowserContext, type CDPSession, type Page } from 'playwright';
import { createServer, type ViteDevServer } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../../../', import.meta.url));

let server: Promise<ViteDevServer> | undefined;
let browser: Promise<Browser> | undefined;
let cacheDir: string | undefined;

function startServer(): Promise<ViteDevServer> {
	server ??= (async () => {
		// Every test file starts its own server. Servers that share node_modules/.vite re-bundle the dependencies
		// under each other and reload the page of a test that is running, so each one keeps its own cache.
		cacheDir = mkdtempSync(join(tmpdir(), 'telar-vite-'));
		const vite = await createServer({
			root: here,
			configFile: false,
			logLevel: 'silent',
			cacheDir,
			plugins: [svelte({ configFile: false })],
			resolve: { conditions: ['browser'] },
			server: { port: 0, host: '127.0.0.1', fs: { allow: [repo] } }
		});
		await vite.listen();
		return vite;
	})();
	return server;
}

function startBrowser(): Promise<Browser> {
	browser ??= chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
	return browser;
}

/** Where the Vite server of this harness keeps its pre-bundled dependencies. */
export async function serverCacheDir(): Promise<string> {
	return (await startServer()).config.cacheDir;
}

/** Stops the browser and the server the harness started. Call it once, after the last test of a file. */
export async function closeHarness(): Promise<void> {
	const [b, s, dir] = [browser, server, cacheDir];
	browser = server = cacheDir = undefined;
	await (await b)?.close();
	await (await s)?.close();
	if (dir) rmSync(dir, { recursive: true, force: true });
}

export interface Point {
	x: number;
	y: number;
}

export interface Box {
	top: number;
	bottom: number;
	left: number;
	right: number;
	width: number;
	height: number;
}

export interface OpenOptions {
	/** Defaults to 360, a phone. */
	width?: number;
	/** Defaults to 760. */
	height?: number;
	/** The `data-theme` the fixture is given. Defaults to light. */
	theme?: 'light' | 'dark';
	/** A touch screen: a finger instead of a mouse. */
	touch?: boolean;
	/** The person asked the system for less motion. */
	reducedMotion?: boolean;
	/** Extra props for the fixture, passed in the address. */
	props?: Record<string, string>;
}

export interface Finger {
	down(at: Point): Promise<unknown>;
	move(at: Point): Promise<unknown>;
	up(): Promise<void>;
}

/** A fixture open in a real Chromium page, with the few things the tests do to it. */
export class FixturePage {
	constructor(
		readonly raw: Page,
		private readonly context: BrowserContext,
		private readonly touch: boolean
	) {}

	evaluate<T>(fn: () => T): Promise<T> {
		return this.raw.evaluate(fn);
	}

	attribute(selector: string, name: string): Promise<string | null> {
		return this.raw.locator(selector).first().getAttribute(name);
	}

	/** The computed value of some CSS properties of an element, by their camelCase name. */
	style(selector: string, names: string[]): Promise<Record<string, string>> {
		return this.raw.locator(selector).first().evaluate((el, list) => {
			const computed = getComputedStyle(el) as unknown as Record<string, string>;
			return Object.fromEntries(list.map((name) => [name, computed[name]]));
		}, names);
	}

	/** The computed value of a custom property, like `--accent`. */
	variable(selector: string, name: string): Promise<string> {
		return this.raw.locator(selector).first().evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop).trim(), name);
	}

	/** Where an element is on the screen, in CSS pixels from its top left corner. */
	rect(selector: string): Promise<Box> {
		return this.raw.locator(selector).first().evaluate((el) => {
			const { top, bottom, left, right, width, height } = el.getBoundingClientRect();
			return { top, bottom, left, right, width, height };
		});
	}

	async scrollTo(y: number): Promise<void> {
		await this.raw.evaluate((to) => window.scrollTo(0, to), y);
		await this.raw.waitForFunction((to) => Math.abs(window.scrollY - to) < 1, y);
	}

	/** One finger, to put down, move and lift step by step. It needs `touch: true`. */
	async finger(): Promise<Finger> {
		if (!this.touch) throw new Error('a finger needs a page opened with touch: true');
		const session: CDPSession = await this.context.newCDPSession(this.raw);
		const send = (type: string, point?: Point) =>
			session.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ x: point.x, y: point.y }] : [] });
		return {
			down: (at) => send('touchStart', at),
			move: (at) => send('touchMove', at),
			up: async () => {
				await send('touchEnd');
				await session.detach();
			}
		};
	}

	/** One finger down at `from`, dragged to `to` in steps and lifted. It needs `touch: true`. */
	async swipe(from: Point, to: Point, steps = 10): Promise<void> {
		const finger = await this.finger();
		await finger.down(from);
		for (let step = 1; step <= steps; step++) {
			await finger.move({ x: from.x + ((to.x - from.x) * step) / steps, y: from.y + ((to.y - from.y) * step) / steps });
		}
		await finger.up();
	}

	close(): Promise<void> {
		return this.context.close();
	}
}

/** Opens a fixture of `tests/repo/browser/fixtures/` in Chromium, mounted with dist/tokens.css and styles/telar.css. */
export async function openFixture(name: string, options: OpenOptions = {}): Promise<FixturePage> {
	const { width = 360, height = 760, theme = 'light', touch = false, reducedMotion = false, props = {} } = options;
	const vite = await startServer();
	const context = await (await startBrowser()).newContext({
		viewport: { width, height },
		hasTouch: touch,
		isMobile: touch,
		colorScheme: theme,
		reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
		permissions: ['camera']
	});
	const page = await context.newPage();
	const base = vite.resolvedUrls?.local[0] ?? '';
	const query = new URLSearchParams({ ...props, fixture: name, theme });
	await page.goto(`${base}?${query}`);
	await page.waitForSelector('html[data-ready="1"]');
	// A layer a fixture mounts open plays its entrance: the page is at rest once those animations end.
	await page.waitForFunction(() =>
		document.getAnimations().every((one) => one.effect?.getTiming().iterations === Infinity || one.playState !== 'running')
	);
	return new FixturePage(page, context, touch);
}

import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { chromium, type Browser, type BrowserContext, type CDPSession, type Page } from 'playwright';
import { createServer, type ViteDevServer } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../../../', import.meta.url));

let server: Promise<ViteDevServer> | undefined;
let browser: Promise<Browser> | undefined;

function startServer(): Promise<ViteDevServer> {
	server ??= (async () => {
		const vite = await createServer({
			root: here,
			configFile: false,
			logLevel: 'silent',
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
	browser ??= chromium.launch();
	return browser;
}

/** Stops the browser and the server the harness started. Call it once, after the last test of a file. */
export async function closeHarness(): Promise<void> {
	const [b, s] = [browser, server];
	browser = server = undefined;
	await (await b)?.close();
	await (await s)?.close();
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

	/** One finger down at `from`, dragged to `to` in steps and lifted. It needs `touch: true`. */
	async swipe(from: Point, to: Point, steps = 10): Promise<void> {
		if (!this.touch) throw new Error('swipe needs a page opened with touch: true');
		const session: CDPSession = await this.context.newCDPSession(this.raw);
		const send = (type: string, point?: Point) =>
			session.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ x: point.x, y: point.y }] : [] });
		await send('touchStart', from);
		for (let step = 1; step <= steps; step++) {
			await send('touchMove', { x: from.x + ((to.x - from.x) * step) / steps, y: from.y + ((to.y - from.y) * step) / steps });
		}
		await send('touchEnd');
		await session.detach();
	}

	close(): Promise<void> {
		return this.context.close();
	}
}

/** Opens a fixture of `tests/repo/browser/fixtures/` in Chromium, mounted with dist/tokens.css and styles/telar.css. */
export async function openFixture(name: string, options: OpenOptions = {}): Promise<FixturePage> {
	const { width = 360, height = 760, theme = 'light', touch = false } = options;
	const vite = await startServer();
	const context = await (await startBrowser()).newContext({
		viewport: { width, height },
		hasTouch: touch,
		isMobile: touch,
		colorScheme: theme
	});
	const page = await context.newPage();
	const base = vite.resolvedUrls?.local[0] ?? '';
	await page.goto(`${base}?fixture=${name}&theme=${theme}`);
	await page.waitForSelector('html[data-ready="1"]');
	return new FixturePage(page, context, touch);
}

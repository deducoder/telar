import { rmSync } from 'node:fs';
import type { OutgoingHttpHeaders } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer, type Plugin } from 'vite';
import { manualFacts } from '../playground/manual/facts';
import { scratchDir } from '../guard/scratch';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../../', import.meta.url));

/** The Vite server that serves the fixtures, the scenarios, the pieces and the manual to the browser tests. */
export interface HarnessServer {
	url: string;
	cacheDir: string;
	close(): Promise<void>;
}

/**
 * Answers every file whole and tells the browser not to keep it. Chromium holds each body it reads from its cache as a 2 MB file in
 * TMPDIR until it collects its memory: two tests that walk the whole manual at once filled the disk, and their pages stopped loading.
 */
const uncached = (): Plugin => ({
	name: 'telar-uncached',
	configureServer(vite) {
		vite.middlewares.use((request, response, next) => {
			delete request.headers['if-none-match'];
			// Vite sets its own Cache-Control as it answers, so this one goes in when the headers are written, the last moment
			const write = response.writeHead.bind(response) as (status: number, headers: OutgoingHttpHeaders) => typeof response;
			response.writeHead = ((status: number, headers?: OutgoingHttpHeaders) => write(status, { ...headers, 'Cache-Control': 'no-store' })) as typeof response.writeHead;
			next();
		});
	}
});

/**
 * Starts the server with its dependencies already bundled, in a cache of its own outside the repo. It never reloads a page:
 * a test reads a page while it is open, and a reload would take it away from under the test.
 */
export async function startHarnessServer(): Promise<HarnessServer> {
	const cacheDir = scratchDir('vite');
	const vite = await createServer({
		root: here,
		configFile: false,
		logLevel: 'silent',
		cacheDir,
		plugins: [svelte({ configFile: false }), manualFacts(), uncached()],
		resolve: { conditions: ['browser'] },
		// The packages Telar depends on are bundled at the start, with Svelte, and not when a page first asks for them
		optimizeDeps: { noDiscovery: true, include: ['jsqr', 'qrcode-generator'] },
		server: { port: 0, host: '127.0.0.1', hmr: false, fs: { allow: [repo] } }
	});
	async function close() {
		await vite.close();
		rmSync(cacheDir, { recursive: true, force: true });
	}
	try {
		// Without discovery the optimizer bundles only `include` and Svelte, and `listen` returns once that bundle is saved:
		// nothing is left running that could write into the cache after the server closes, and no page is ever reloaded
		await vite.listen();
	} catch (error) {
		// Nobody gets a server that failed to start, so nobody else would close it
		await close();
		throw error;
	}
	return { url: vite.resolvedUrls?.local[0] ?? '', cacheDir, close };
}

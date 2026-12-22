import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';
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
		plugins: [svelte({ configFile: false }), manualFacts()],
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

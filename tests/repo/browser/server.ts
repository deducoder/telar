import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';
import { manualFacts } from '../playground/manual/facts';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../../../', import.meta.url));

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
	const cacheDir = mkdtempSync(join(tmpdir(), 'telar-vite-'));
	const vite = await createServer({
		root: here,
		configFile: false,
		logLevel: 'silent',
		cacheDir,
		plugins: [svelte({ configFile: false }), manualFacts()],
		resolve: { conditions: ['browser'] },
		// The packages Telar depends on are bundled at the start, with Svelte, and not when a page first asks for them
		optimizeDeps: { include: ['jsqr', 'qrcode-generator'] },
		server: { port: 0, host: '127.0.0.1', hmr: false, fs: { allow: [repo] } }
	});
	await vite.listen();
	const optimizer = vite.environments.client.depsOptimizer;
	// The tests start once the dependencies the pages import are bundled, so none is bundled again while a page is open
	if (optimizer?.initState === 'idle') await optimizer.init();
	await optimizer?.scanProcessing;
	return {
		url: vite.resolvedUrls?.local[0] ?? '',
		cacheDir,
		async close() {
			await vite.close();
			rmSync(cacheDir, { recursive: true, force: true });
		}
	};
}

import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../browser/', import.meta.url));

/** Builds the fixtures and the scenarios of the harness as a static site, with an index page, into `outDir`. */
export async function buildPlayground(outDir: string): Promise<void> {
	await build({
		// The plugin, the conditions and the folders it may read are those of the harness folder, the same `npm run playground` opens
		root,
		configFile: join(root, 'vite.config.ts'),
		logLevel: 'warn',
		base: './',
		// main.ts waits for the fixture it mounts with a top-level await
		build: { outDir, emptyOutDir: true, target: 'esnext' }
	});
	writeFileSync(join(outDir, '_headers'), '/*\n  X-Robots-Tag: noindex\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildPlayground(resolve(process.argv[2] ?? 'playground-dist'));

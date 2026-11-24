import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// What `npm run playground` (vite tests/repo/browser --host) needs to compile the pieces; the static build and the harness set the same by themselves
export default defineConfig({
	plugins: [svelte({ configFile: false })],
	resolve: { conditions: ['browser'] },
	server: { fs: { allow: [fileURLToPath(new URL('../../../', import.meta.url))] } }
});

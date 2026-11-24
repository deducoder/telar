import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// What compiles the pieces: `npm run playground` (vite tests/repo/browser --host) and the static build of the playground read it
export default defineConfig({
	plugins: [svelte({ configFile: false })],
	resolve: { conditions: ['browser'] },
	server: { fs: { allow: [fileURLToPath(new URL('../../../', import.meta.url))] } }
});

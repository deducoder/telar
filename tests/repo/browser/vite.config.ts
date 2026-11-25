import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { manualFacts } from '../playground/manual/facts';

// What compiles the pieces: `npm run playground` (vite tests/repo/browser --host) and the static build of the playground read it
export default defineConfig({
	plugins: [svelte({ configFile: false }), manualFacts()],
	resolve: { conditions: ['browser'] },
	server: { fs: { allow: [fileURLToPath(new URL('../../../', import.meta.url))] } }
});

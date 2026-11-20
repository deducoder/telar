import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [svelte()],
	resolve: { conditions: ['browser'] },
	// The repo tests run svelte-package twice, which takes longer than the 5 s default
	test: { testTimeout: 30000 }
});

import { svelte } from '@sveltejs/vite-plugin-svelte';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [svelte()],
	resolve: { conditions: ['browser'] },
	test: {
		// The repo tests run svelte-package twice, which takes longer than the 5 s default
		testTimeout: 30000,
		// svelte-package leaves compiled copies of the tests in .svelte-kit; they are not tests of their own
		exclude: [...configDefaults.exclude, '.svelte-kit/**']
	}
});

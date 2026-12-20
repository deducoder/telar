import { svelte } from '@sveltejs/vite-plugin-svelte';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [svelte()],
	resolve: { conditions: ['browser'] },
	test: {
		// The repo tests run svelte-package twice, which takes longer than the 5 s default
		testTimeout: 30000,
		// svelte-package leaves compiled copies of the tests in .svelte-kit; they are not tests of their own. The worktrees
		// of .claude are other branches checked out inside this one: their tests are not this branch's
		exclude: [...configDefaults.exclude, '.svelte-kit/**', '.claude/**'],
		// Each browser test opens its own Chromium or WebKit: one worker per core saturates the machine
		maxWorkers: 4,
		// First the scratch folders a stopped run left behind go; then one Vite server for the fixtures, the pieces and the
		// manual, shared by every file of the run
		globalSetup: ['tests/repo/scratch.ts', 'tests/repo/browser/global-server.ts']
	}
});

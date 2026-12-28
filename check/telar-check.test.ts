import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadNames } from './names.js';
import { product } from './product';

const command = fileURLToPath(new URL('./telar-check.js', import.meta.url));
const run = (cwd: string, ...args: string[]) => spawnSync(process.execPath, [command, ...args], { cwd, encoding: 'utf8' });

const OLD = "<script>\n\timport Sheet from '@deducoder/telar/components/Sheet.svelte';\n</script>\n<Sheet action={x} />\n";

describe('the telar-check command', () => {
	it('says there is nothing to change and ends without error', () => {
		const result = run(product({ 'src/a.svelte': '<button class="t-btn t-btn--primary">Ir</button>\n' }), 'src');
		expect(result.stdout).toBe('telar-check: nothing to change.\n');
		expect(result.status).toBe(0);
	});

	it('lists each use from where it runs and ends with an error', () => {
		const result = run(product({ 'src/a.svelte': OLD, 'tests/a.spec.ts': "page.locator('.t-area');\n" }), 'src', 'tests');
		expect(result.stdout).toBe(
			[
				'src/a.svelte:4  Sheet.action is removed in v0.7.0: use header, children and footer, with your form in the content and its button',
				'tests/a.spec.ts:1  t-area is an internal piece of Telar: take it out of your markup, CSS and tests',
				'telar-check: 2 things to change.\n'
			].join('\n')
		);
		expect(result.status).toBe(1);
	});

	it('ends with another error when it could not check, and never calls that clean', () => {
		const dir = product({ 'src/bad.svelte': '<div>\n{#if}\n' });
		for (const [args, told] of [
			[[], 'tell it what to check, as in `npx telar-check src`'],
			[['nowhere'], 'nowhere does not exist'],
			[['src'], 'could not read src/bad.svelte']
		] as const) {
			const result = run(dir, ...args);
			expect(result.status, told).toBe(2);
			expect(result.stderr, told).toContain(told);
			expect(result.stdout, told).not.toContain('nothing to change');
		}
	});
});

describe('what telar-check looks for', () => {
	it('is what Telar removed, what it deprecates in its three places and its internal classes', () => {
		const root = product({
			'check/removed.json': '{ "t-gone": { "replacedBy": "t-a", "removedIn": "0.7.0" }, "Field.type": { "retyped": true, "since": "0.9.0", "only": ["a", "b"] }, "Field.end": { "retyped": true } }',
			'styles/deprecated.json': '{ "t-soft": { "replacedBy": "t-b", "removedIn": "0.10.0" } }',
			'tokens/deprecated.json': '{ "--soft": { "replacedBy": "--b", "removedIn": "0.10.0" } }',
			'styles/pieces.json': '{ "t-a": "public", "t-in": "internal" }',
			'dist/svelte/Sheet/Sheet.svelte': "<script>\n$effect(() => {\n\tif (x) deprecated({\n\t\tcomponent: 'Sheet',\n\t\tname: 'old',\n\t\treplacement: 'new',\n\t\tremovedIn: '0.10.0'\n\t});\n});\n</script>\n"
		});
		expect(loadNames(root)).toEqual({
			narrowed: [{ name: 'Field.type', since: '0.9.0', only: ['a', 'b'], number: undefined }],
			gone: [
				{ name: 't-gone', replacedBy: 't-a', removedIn: '0.7.0', state: 'removed' },
				{ name: 't-soft', replacedBy: 't-b', removedIn: '0.10.0', state: 'deprecated' },
				{ name: '--soft', replacedBy: '--b', removedIn: '0.10.0', state: 'deprecated' },
				{ name: 'Sheet.old', replacedBy: 'new', removedIn: '0.10.0', state: 'deprecated' }
			],
			internal: ['t-in']
		});
	});
});

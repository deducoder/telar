import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { loadNames } from './names.js';

const command = fileURLToPath(new URL('./telar-check.js', import.meta.url));
const temporary: string[] = [];
afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function folder(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), 'telar-check-'));
	temporary.push(dir);
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	return dir;
}

const run = (cwd: string, ...args: string[]) => spawnSync(process.execPath, [command, ...args], { cwd, encoding: 'utf8' });

const OLD = "<script>\n\timport Sheet from 'telar/components/Sheet.svelte';\n</script>\n<Sheet action={x} />\n";

describe('the telar-check command', () => {
	it('says there is nothing to change and ends without error', () => {
		const result = run(folder({ 'src/a.svelte': '<button class="t-btn t-btn--primary">Ir</button>\n' }), 'src');
		expect(result.stdout).toBe('telar-check: nothing to change.\n');
		expect(result.status).toBe(0);
	});

	it('lists each use from where it runs and ends with an error', () => {
		const result = run(folder({ 'src/a.svelte': OLD, 'tests/a.spec.ts': "page.locator('.t-area');\n" }), 'src', 'tests');
		expect(result.stdout).toBe(
			[
				'src/a.svelte:4  Sheet.action is removed in v0.7.0: use doneLabel (with onsubmit or formaction)',
				'tests/a.spec.ts:1  t-area is an internal piece of Telar: take it out of your markup, CSS and tests',
				'telar-check: 2 things to change.\n'
			].join('\n')
		);
		expect(result.status).toBe(1);
	});

	it('ends with another error when it could not check, and never calls that clean', () => {
		const dir = folder({ 'src/bad.svelte': '<div>\n{#if}\n' });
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
		const root = folder({
			'check/removed.json': '{ "t-gone": { "replacedBy": "t-a", "removedIn": "0.7.0" } }',
			'styles/deprecated.json': '{ "t-soft": { "replacedBy": "t-b", "removedIn": "0.10.0" } }',
			'tokens/deprecated.json': '{ "--soft": { "replacedBy": "--b", "removedIn": "0.10.0" } }',
			'styles/pieces.json': '{ "t-a": "public", "t-in": "internal" }',
			'dist/svelte/Sheet/Sheet.svelte': "<script>\n$effect(() => {\n\tif (x) deprecated({\n\t\tcomponent: 'Sheet',\n\t\tname: 'old',\n\t\treplacement: 'new',\n\t\tremovedIn: '0.10.0'\n\t});\n});\n</script>\n"
		});
		expect(loadNames(root)).toEqual({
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

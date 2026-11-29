import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { scan } from './scan.js';

const temporary: string[] = [];
afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** The code of a product, written to a folder of its own. */
function product(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), 'telar-check-'));
	temporary.push(dir);
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	return dir;
}

const old = (name: string, replacedBy: string, state: 'removed' | 'deprecated' = 'removed') => ({ name, replacedBy, state, removedIn: '0.10.0' });
const names = {
	gone: [old('t-old', 't-new'), old('t-soft', 't-firm', 'deprecated'), old('--old-ink', '--ink'), old('accent:mar', 'anil'), old('pair:vieja', 'sobria'), old('./old.js', 'telar/hold.js')],
	internal: [] as string[]
};

const found = async (files: Record<string, string>, data = names) => {
	const dir = product(files);
	const { uses } = await scan([dir], data);
	return uses.map((use) => `${use.file.slice(dir.length + 1)}:${use.line} ${use.name} ${use.reason}`);
};

describe('telar-check finds what is removed or deprecated', () => {
	it('lists each use of a class and of a token with its file, line and replacement', async () => {
		expect(
			await found({
				'src/a.svelte': '<p class="x">\n<button class="t-old">Ir</button>\n<div class:t-soft={on}></div>\n',
				'src/b.css': '.card { color: var(--old-ink); }\n.t-old:hover { }\n',
				'tests/c.test.ts': "page.locator('.t-old')\n"
			})
		).toEqual([
			'src/a.svelte:2 t-old is removed in v0.10.0: use t-new',
			'src/a.svelte:3 t-soft is deprecated and removed in v0.10.0: use t-firm',
			'src/b.css:1 --old-ink is removed in v0.10.0: use --ink',
			'src/b.css:2 t-old is removed in v0.10.0: use t-new',
			'tests/c.test.ts:1 t-old is removed in v0.10.0: use t-new'
		]);
	});

	it('takes a name only whole', async () => {
		expect(await found({ 'a.css': '.t-old-card, .my-t-old, .t-older { color: var(--old-ink-soft); --t-old: 1 }\n' })).toEqual([]);
	});

	it('finds the id of an accent and of a type pair, and a file of the package, where a product writes them', async () => {
		expect(
			await found({
				'app.html': '<body class="telar" data-accent="mar" data-type="vieja">\n',
				'theme.ts': "root.setAttribute('data-accent', 'mar');\nconst brand = { accent: 'mar' };\nconst sea = 'mar';\nimport 'telar/old.js';\n"
			})
		).toEqual([
			'app.html:1 accent:mar is removed in v0.10.0: use anil',
			'app.html:1 pair:vieja is removed in v0.10.0: use sobria',
			'theme.ts:1 accent:mar is removed in v0.10.0: use anil',
			'theme.ts:2 accent:mar is removed in v0.10.0: use anil',
			'theme.ts:4 ./old.js is removed in v0.10.0: use telar/hold.js'
		]);
	});

	it('leaves out what a product does not write, and reads a file it is given by itself', async () => {
		const dir = product({ 'package.json': '{}', 'node_modules/x/a.css': '.t-old{}', 'dist/a.css': '.t-old{}', '.svelte-kit/a.css': '.t-old{}', 'build/a.css': '.t-old{}', 'notes.md': 't-old', 'one.css': '.t-old{}' });
		expect((await scan([dir], names)).uses.map((use) => use.file)).toEqual([join(dir, 'one.css')]);
		expect((await scan([join(dir, 'one.css')], names)).uses).toHaveLength(1);
	});

	it('changes no file', async () => {
		const files = { 'a.svelte': '<div class="t-old"></div>\n', 'b.css': '.t-old{}\n' };
		const dir = product(files);
		const state = () => Object.keys(files).map((path) => [readFileSync(join(dir, path), 'utf8'), statSync(join(dir, path)).mtimeMs]);
		const before = state();
		await scan([dir], names);
		expect(state()).toEqual(before);
	});
});

const props = { gone: [old('Sheet.action', 'doneLabel'), old('Sheet.headerEnd', 'the body of the sheet'), old('Sheet.open', 'shown', 'deprecated')], internal: [] as string[] };

describe('telar-check finds the props a product passes', () => {
	it('finds each way of passing a prop to a component of Telar, with its line', async () => {
		const page = [
			'<script lang="ts">',
			"	import Panel from 'telar/components/Sheet.svelte';",
			'	let open: boolean = $state(false);',
			'</script>',
			'<Panel',
			'	action={save}',
			'	bind:open',
			'	title="x">',
			'	{#snippet headerEnd()}<b>1</b>{/snippet}',
			'</Panel>',
			'{#if open}<Panel {open} />{/if}',
			'<style lang="scss">.a { .b { color: red } }</style>'
		].join('\n');
		expect(await found({ 'src/+page.svelte': page }, props)).toEqual([
			'src/+page.svelte:6 Sheet.action is removed in v0.10.0: use doneLabel',
			'src/+page.svelte:7 Sheet.open is deprecated and removed in v0.10.0: use shown',
			'src/+page.svelte:9 Sheet.headerEnd is removed in v0.10.0: use the body of the sheet',
			'src/+page.svelte:11 Sheet.open is deprecated and removed in v0.10.0: use shown'
		]);
	});

	it('does not take for Telar a component of the product with the same name', async () => {
		expect(await found({ 'a.svelte': "<script>\n\timport Sheet from './Sheet.svelte';\n</script>\n<Sheet action={x} />\n" }, props)).toEqual([]);
	});

	it('names a Svelte file it cannot read, instead of taking it for clean', async () => {
		const dir = product({ 'bad.svelte': '<div>\n{#if}\n' });
		expect((await scan([dir], props)).unreadable.map((one) => one.file)).toEqual([join(dir, 'bad.svelte')]);
	});
});

describe('telar-check finds the internal pieces a product uses', () => {
	const internal = { gone: [old('t-sheet-old', 't-sheet')], internal: ['t-area', 't-sheet-head', 't-sheet-old'] };

	it('lists each one in the markup, the CSS and the tests, with its file and line', async () => {
		const reason = 'is an internal piece of Telar: take it out of your markup, CSS and tests';
		expect(
			await found(
				{
					'src/a.svelte': '<div>\n<div class="t-sheet-head"></div>\n</div>\n<style>\n:global(.t-area) { gap: 0 }\n</style>\n',
					'tests/a.spec.ts': "\nawait page.locator('.t-sheet-head').click();\n"
				},
				internal
			)
		).toEqual([`src/a.svelte:2 t-sheet-head ${reason}`, `src/a.svelte:5 t-area ${reason}`, `tests/a.spec.ts:2 t-sheet-head ${reason}`]);
	});

	it('leaves alone a public class and a class of the product, and tells what is removed only once', async () => {
		expect(await found({ 'a.css': '.t-btn, .t-sheet, .t-area-mine, .t-sheet-header { }\n.t-sheet-old { }\n' }, internal)).toEqual(['a.css:2 t-sheet-old is removed in v0.10.0: use t-sheet']);
	});
});

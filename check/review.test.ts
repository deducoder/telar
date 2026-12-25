import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadNames } from './names.js';
import { product } from './product';
import { scan } from './scan.js';

const old = (name: string) => ({ name, replacedBy: 'x', removedIn: '0.10.0', state: 'removed' as const });
const data = { gone: [old('t-old'), old('accent:mar'), old('pair:vieja'), old('Sheet.action'), old('Sheet.children')], internal: [] as string[] };
const lines = async (dir: string, path = dir) => {
	const { uses, unreadable } = await scan([path], data);
	expect(unreadable).toEqual([]);
	return uses.map((use) => `${use.file.slice(dir.length + 1)}:${use.line} ${use.name}`);
};
const IMPORT = "<script>\n\timport Sheet from '@deducoder/telar/components/Sheet.svelte';\n</script>\n";

describe('telar-check never calls clean what it did not read', () => {
	it('reads a route or a folder of the code called build or dist, and skips only what a package builds', async () => {
		const dir = product({
			'package.json': '{}',
			'build/out.css': '.t-old{}',
			'dist/out.css': '.t-old{}',
			'src/routes/build/+page.svelte': '<div class="t-old"></div>',
			'src/lib/dist/a.css': '.t-old{}'
		});
		expect(await lines(dir)).toEqual(['src/lib/dist/a.css:1 t-old', 'src/routes/build/+page.svelte:1 t-old']);
	});

	it('follows a linked folder, once, and does not stop at a link that leads nowhere', async () => {
		const shared = product({ 'a.css': '.t-old{}' });
		const dir = product({ 'src/b.css': '' });
		symlinkSync(shared, join(dir, 'src', 'lib'), 'dir');
		symlinkSync(join(dir, 'src'), join(dir, 'src', 'again.js'), 'dir');
		symlinkSync(join(dir, 'gone'), join(dir, 'src', 'broken'), 'dir');
		expect(await lines(dir)).toEqual(['src/lib/a.css:1 t-old']);
	});

	it('reads the other files that hold styles or markup', async () => {
		const dir = product(Object.fromEntries(['pcss', 'postcss', 'styl', 'svx', 'mdx'].map((kind) => [`a.${kind}`, '.t-old{}'])));
		expect(await lines(dir)).toHaveLength(5);
	});

	it('finds an id compared, chosen between two and set through dataset', async () => {
		const dir = product({
			'a.ts': "root.dataset.type = 'vieja';\nif (accent === 'mar') {}\n",
			'b.svelte': "<div data-accent={dark ? 'jade' : 'mar'}></div>\n",
			'c.ts': "const x = { accent: 'jade', name: 'mar' };\n"
		});
		expect(await lines(dir)).toEqual(['a.ts:1 pair:vieja', 'a.ts:2 accent:mar', 'b.svelte:1 accent:mar']);
	});

	it('finds a prop passed through svelte:component, and the content passed as children', async () => {
		const dir = product({ 'a.svelte': `${IMPORT}<svelte:component this={Sheet} action={x} />\n<Sheet>\n\t<p>1</p>\n</Sheet>\n<Sheet>\n\t<!-- nada -->\n</Sheet>\n` });
		expect(await lines(dir)).toEqual(['a.svelte:4 Sheet.action', 'a.svelte:6 Sheet.children']);
	});

	it('reads a file that names a style tag in a comment or in a string', async () => {
		const dir = product({
			'a.svelte': `${IMPORT}<!-- see <style> below -->\n<Sheet action={x} />\n<style>\n.a { }\n</style>\n`,
			'b.svelte': "<script>\n\timport Sheet from '@deducoder/telar/components/Sheet.svelte';\n\tconst css = '<style>';\n</script>\n<Sheet action={css} />\n<style>.a{}</style>\n"
		});
		expect(await lines(dir)).toEqual(['a.svelte:5 Sheet.action', 'b.svelte:5 Sheet.action']);
	});

	it('does not list a name that stays and only changes what it does', () => {
		const root = product({
			'check/removed.json': '{ "RangeField": { "changed": "unreleased" }, "Sheet.action": { "replacedBy": "doneLabel", "removedIn": "0.7.0" } }',
			'styles/deprecated.json': '{}',
			'tokens/deprecated.json': '{}',
			'styles/pieces.json': '{}',
			'dist/svelte/Sheet/Sheet.svelte': ''
		});
		expect(loadNames(root).gone.map((one) => one.name)).toEqual(['Sheet.action']);
	});

	it('finds a deprecation declared in a script of the package', () => {
		const call = "deprecated({ component: 'Sheet', name: 'old', replacement: 'new', removedIn: '0.10.0' });";
		const root = product({
			'check/removed.json': '{ "Sheet.doneLabel": { "retyped": true } }',
			'styles/deprecated.json': '{}',
			'tokens/deprecated.json': '{}',
			'styles/pieces.json': '{}',
			'dist/svelte/Sheet/helper.svelte.js': call
		});
		expect(loadNames(root).gone.map((one) => one.name)).toEqual(['Sheet.old']);
	});
});

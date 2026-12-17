import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scan } from './scan.js';
import { loadNames } from './names.js';
import { product } from './product';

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

describe('telar-check finds fields inside a group', () => {
	const GROUPED = 'is a field inside a group: put it loose or in a Card (t-card); a field inside a group is removed in v0.11.0';
	const none = { gone: [], internal: [] as string[] };

	it('lists each field inside a group, of the classes or of a component, with its file and line', async () => {
		expect(
			await found(
				{
					'src/a.svelte': "<script>\n\timport PasswordField from 'telar/components/PasswordField.svelte';\n</script>\n<div class=\"t-group\">\n\t<div class=\"t-field\"><input class=\"t-input\" /></div>\n\t<div class=\"t-field\">\n\t\t<input class=\"t-input\" />\n\t</div>\n\t<PasswordField label=\"Clave\" />\n</div>\n",
					'b.html': '<section class="t-section"><div class="box t-group"><div class="t-field is-error"></div></div></section>\n'
				},
				none
			)
		).toEqual([`b.html:1 t-field ${GROUPED}`, `src/a.svelte:5 t-field ${GROUPED}`, `src/a.svelte:6 t-field ${GROUPED}`, `src/a.svelte:9 PasswordField ${GROUPED}`]);
	});

	it('leaves out fields that are loose or inside a card, and a group with lines only', async () => {
		expect(
			await found(
				{
					'src/a.svelte': '<div class="t-field"><input class="t-input" /></div>\n<div class="t-card t-card--compact"><div class="t-field"></div></div>\n<div class="t-group"><label class="t-line"><span>Avisos</span></label></div>\n<div class="t-group-like"><div class="t-field"></div></div>\n'
				},
				none
			)
		).toEqual([]);
	});

	it('takes only a field that is a child of the group, through the blocks of Svelte', async () => {
		const page = [
			'<script>',
			"	import Sheet from 'telar/components/Sheet.svelte';",
			"	import PasswordField from 'telar/components/PasswordField.svelte';",
			'</script>',
			'<div class="t-group">',
			'	<div class="t-line"><span>Cuenta</span></div>',
			'	<Sheet title="Editar"><div class="t-field"></div><PasswordField label="Clave" /></Sheet>',
			'	<div class="t-card"><div class="t-field"></div></div>',
			'	<div><div class="t-field"></div></div>',
			'	{#snippet extra()}<div class="t-field"></div>{/snippet}',
			'	{#if open}',
			'		<div class="t-field"></div>',
			'	{:else}',
			'		{#each items as item (item)}<PasswordField label={item} />{/each}',
			'	{/if}',
			'	{#key id}<div class="t-field"></div>{/key}',
			'	{#await load}<div class="t-field"></div>{:then}<span></span>{/await}',
			'</div>'
		].join('\n');
		expect(await found({ 'a.svelte': page }, none)).toEqual([
			`a.svelte:12 t-field ${GROUPED}`,
			`a.svelte:14 PasswordField ${GROUPED}`,
			`a.svelte:16 t-field ${GROUPED}`,
			`a.svelte:17 t-field ${GROUPED}`
		]);
	});

	it('takes a field drawn by svelte:component or svelte:element', async () => {
		const page = "<script>\n\timport PasswordField from 'telar/components/PasswordField.svelte';\n</script>\n<div class=\"t-group\">\n\t<svelte:component this={PasswordField} label=\"Clave\" />\n\t<svelte:element this={tag} class=\"t-field\"></svelte:element>\n</div>\n<svelte:element this={tag} class=\"t-group\"><div class=\"t-field\"></div></svelte:element>\n";
		expect(await found({ 'a.svelte': page }, none)).toEqual([`a.svelte:5 PasswordField ${GROUPED}`, `a.svelte:6 t-field ${GROUPED}`, `a.svelte:8 t-field ${GROUPED}`]);
	});

	it('does not call unreadable a file with a group that Svelte cannot read when it looks for no prop, and checks the rest of it', async () => {
		const dir = product({
			'a.html': '<div class="t-group">\n\t<div class="t-field">{{ user.name }}</div>\n\t<button class="t-old" onclick="f({a:1})">Ir</button>\n</div>\n',
			'b.svelte': '<div class="t-group">\n{#if}\n'
		});
		const { uses, unreadable } = await scan([dir], { ...none, gone: [old('t-old', 't-new')] });
		expect(unreadable).toEqual([]);
		expect(uses.map((use) => `${use.file.slice(dir.length + 1)}:${use.line} ${use.name}`)).toEqual(['a.html:3 t-old']);
	});

	it('still names a Svelte file with a group that it cannot read when it looks for props', async () => {
		const dir = product({ 'bad.svelte': '<div class="t-group">\n{#if}\n' });
		expect((await scan([dir], { gone: [old('Sheet.action', 'doneLabel')], internal: [] })).unreadable.map((one) => one.file)).toEqual([join(dir, 'bad.svelte')]);
	});
});

describe('telar-check finds the solid icon button of a product, removed in v0.11.0', () => {
	it('says the file and the line of each use, and to use a large primary icon button instead', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		expect(await found({ 'src/a.svelte': '<p>Nuevo</p>\n<button class="t-iconbtn t-iconbtn--solid" aria-label="Agregar"></button>\n' }, telar)).toEqual([
			'src/a.svelte:2 t-iconbtn--solid is removed in v0.11.0: use t-iconbtn--primary t-iconbtn--large'
		]);
	});
});

describe('telar-check finds the undo of a toast, removed in v0.13.0', () => {
	const telar = () => loadNames(join(import.meta.dirname, '..'));

	it('finds undoLabel and onundo in the message of a toast, on one line or on several, and not in RemovedPlace', async () => {
		const uses = await found(
			{
				'src/a.svelte':
					"<script>\n\tlet toast = $state(null);\n\tconst undo = () => (toast = { id: 1, tone: 'ok', text: 'Quitado', undoLabel: 'Deshacer', onundo: () => { back(); } });\n\tconst other = () => {\n\t\ttoast = {\n\t\t\tid: 2,\n\t\t\ttone: 'info',\n\t\t\ttext: 'Archivado',\n\t\t\tonundo: restore\n\t\t};\n\t};\n</script>\n<RemovedPlace name=\"Uno\" undoLabel=\"Deshacer\" undoName=\"Deshacer quitar Uno\" removedLabel=\"Quitado\" onundo={restore} />\n"
			},
			telar()
		);
		expect(uses.map((use) => use.split(' ').slice(0, 2).join(' '))).toEqual(['src/a.svelte:3 Toast.undoLabel', 'src/a.svelte:3 Toast.onundo', 'src/a.svelte:9 Toast.onundo']);
		expect(uses[0]).toMatch(/is removed in v0\.13\.0: use RemovedPlace/);
	});

	it('finds the action of the toast helper in the tests of a product, and not an action of its own', async () => {
		const uses = await found(
			{
				'tests/a.test.ts': "import { toast } from 'telar/testing';\nconst told = toast(page);\nawait told.shown();\nawait told.action();\nawait toast(page).action();\n",
				'tests/b.test.ts': "import { menu } from './menu';\nawait menu(page).action();\n"
			},
			telar()
		);
		expect(uses.map((use) => use.split(' ').slice(0, 2).join(' '))).toEqual(['tests/a.test.ts:4 ToastHelper.action', 'tests/a.test.ts:5 ToastHelper.action']);
	});
});

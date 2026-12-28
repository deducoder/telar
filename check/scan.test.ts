import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scan } from './scan.js';
import { loadNames } from './names.js';
import { product } from './product';

const old = (name: string, replacedBy: string, state: 'removed' | 'deprecated' = 'removed') => ({ name, replacedBy, state, removedIn: '0.10.0' });
const names = {
	gone: [old('t-old', 't-new'), old('t-soft', 't-firm', 'deprecated'), old('--old-ink', '--ink'), old('accent:mar', 'anil'), old('pair:vieja', 'sobria'), old('./old.js', '@deducoder/telar/hold.js')],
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
				'theme.ts': "root.setAttribute('data-accent', 'mar');\nconst brand = { accent: 'mar' };\nconst sea = 'mar';\nimport '@deducoder/telar/old.js';\n"
			})
		).toEqual([
			'app.html:1 accent:mar is removed in v0.10.0: use anil',
			'app.html:1 pair:vieja is removed in v0.10.0: use sobria',
			'theme.ts:1 accent:mar is removed in v0.10.0: use anil',
			'theme.ts:2 accent:mar is removed in v0.10.0: use anil',
			'theme.ts:4 ./old.js is removed in v0.10.0: use @deducoder/telar/hold.js'
		]);
	});

	it('reads the package by its name in npm and by `telar`, the one an alias keeps, and no other', async () => {
		for (const name of ['@deducoder/telar', 'telar']) expect(await found({ 'theme.ts': `import '${name}/old.js';\n` }), name).toEqual(['theme.ts:1 ./old.js is removed in v0.10.0: use @deducoder/telar/hold.js']);
		expect(await found({ 'theme.ts': "import 'my-telar/old.js';\n" })).toEqual([]);
		const page = (name: string) => ({ 'a.svelte': `<script>\n\timport Sheet from '${name}/components/Sheet.svelte';\n</script>\n<Sheet action={x} />\n` });
		for (const [name, times] of [['@deducoder/telar', 1], ['telar', 1], ['@other/telar', 0]] as const) expect((await scan([product(page(name))], props)).uses, name).toHaveLength(times);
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
			"	import Panel from '@deducoder/telar/components/Sheet.svelte';",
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

	it('does not take a name that only starts like one that is gone, `actions`, for the `action` a sheet had', async () => {
		const page = "<script>\n\timport Sheet from '@deducoder/telar/components/Sheet.svelte';\n</script>\n<Sheet title=\"x\">\n\t{#snippet actions()}<b>1</b>{/snippet}\n</Sheet>\n<Sheet actions={zone} />\n";
		expect(await found({ 'a.svelte': page }, loadNames(join(import.meta.dirname, '..')))).toEqual([]);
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
					'src/a.svelte': "<script>\n\timport CodeInput from '@deducoder/telar/components/CodeInput.svelte';\n</script>\n<div class=\"t-group\">\n\t<div class=\"t-field\"><input class=\"t-input\" /></div>\n\t<div class=\"t-field\">\n\t\t<input class=\"t-input\" />\n\t</div>\n\t<CodeInput label=\"Clave\" />\n</div>\n",
					'b.html': '<section class="t-section"><div class="box t-group"><div class="t-field is-error"></div></div></section>\n'
				},
				none
			)
		).toEqual([`b.html:1 t-field ${GROUPED}`, `src/a.svelte:5 t-field ${GROUPED}`, `src/a.svelte:6 t-field ${GROUPED}`, `src/a.svelte:9 CodeInput ${GROUPED}`]);
	});

	it('leaves out fields that are loose or inside a card, and a group with lines only', async () => {
		expect(
			await found(
				{
					'src/a.svelte': '<div class="t-field"><input class="t-input" /></div>\n<div class="t-card"><div class="t-field"></div></div>\n<div class="t-group"><label class="t-line"><span>Avisos</span></label></div>\n<div class="t-group-like"><div class="t-field"></div></div>\n'
				},
				none
			)
		).toEqual([]);
	});

	it('takes only a field that is a child of the group, through the blocks of Svelte', async () => {
		const page = [
			'<script>',
			"	import Sheet from '@deducoder/telar/components/Sheet.svelte';",
			"	import CodeInput from '@deducoder/telar/components/CodeInput.svelte';",
			'</script>',
			'<div class="t-group">',
			'	<div class="t-line"><span>Cuenta</span></div>',
			'	<Sheet title="Editar"><div class="t-field"></div><CodeInput label="Clave" /></Sheet>',
			'	<div class="t-card"><div class="t-field"></div></div>',
			'	<div><div class="t-field"></div></div>',
			'	{#snippet extra()}<div class="t-field"></div>{/snippet}',
			'	{#if open}',
			'		<div class="t-field"></div>',
			'	{:else}',
			'		{#each items as item (item)}<CodeInput label={item} />{/each}',
			'	{/if}',
			'	{#key id}<div class="t-field"></div>{/key}',
			'	{#await load}<div class="t-field"></div>{:then}<span></span>{/await}',
			'</div>'
		].join('\n');
		expect(await found({ 'a.svelte': page }, none)).toEqual([
			`a.svelte:12 t-field ${GROUPED}`,
			`a.svelte:14 CodeInput ${GROUPED}`,
			`a.svelte:16 t-field ${GROUPED}`,
			`a.svelte:17 t-field ${GROUPED}`
		]);
	});

	it('takes a field drawn by svelte:component or svelte:element', async () => {
		const page = "<script>\n\timport CodeInput from '@deducoder/telar/components/CodeInput.svelte';\n</script>\n<div class=\"t-group\">\n\t<svelte:component this={CodeInput} label=\"Clave\" />\n\t<svelte:element this={tag} class=\"t-field\"></svelte:element>\n</div>\n<svelte:element this={tag} class=\"t-group\"><div class=\"t-field\"></div></svelte:element>\n";
		expect(await found({ 'a.svelte': page }, none)).toEqual([`a.svelte:5 CodeInput ${GROUPED}`, `a.svelte:6 t-field ${GROUPED}`, `a.svelte:8 t-field ${GROUPED}`]);
	});

	it('takes the components that draw their own field, and a TextArea only with its name', async () => {
		const page = [
			'<script>',
			"	import Field from '@deducoder/telar/components/Field.svelte';",
			"	import CodeInput from '@deducoder/telar/components/CodeInput.svelte';",
			"	import TextArea from '@deducoder/telar/components/TextArea.svelte';",
			'</script>',
			'<div class="t-group">',
			'	<Field label="Nombre" />',
			'	<CodeInput label="Código" />',
			'	<TextArea label="Notas" />',
			'	<TextArea aria-label="Notas" />',
			'</div>'
		].join('\n');
		expect(await found({ 'a.svelte': page }, none)).toEqual([`a.svelte:7 Field ${GROUPED}`, `a.svelte:8 CodeInput ${GROUPED}`, `a.svelte:9 TextArea ${GROUPED}`]);
	});

	it('takes an Autocomplete, which draws its own field', async () => {
		const page = "<script>\n\timport Autocomplete from '@deducoder/telar/components/Autocomplete.svelte';\n</script>\n<div class=\"t-group\">\n\t<Autocomplete label=\"Ciudad\" {options} />\n</div>";
		expect(await found({ 'a.svelte': page }, none)).toEqual([`a.svelte:5 Autocomplete ${GROUPED}`]);
	});

	it('takes a Select, which draws its own field, and not its loose form, which goes in a line of the group', async () => {
		const page = [
			'<script>',
			"	import Select from '@deducoder/telar/components/Select.svelte';",
			'</script>',
			'<div class="t-group">',
			'	<Select label="Estado" {options} />',
			'	<Select label="Estado" {options} compact={false} />',
			'	<Select label="Estado" {options} compact />',
			'	<Select label="Estado" {options} {compact} />',
			'	<div class="t-line"><span>Estado</span><Select label="Estado" {options} compact /></div>',
			'</div>'
		].join('\n');
		expect(await found({ 'a.svelte': page }, none)).toEqual([`a.svelte:5 Select ${GROUPED}`, `a.svelte:6 Select ${GROUPED}`]);
	});

	it('takes a Choice and a Checkbox, which draw their own field, and not a Switch, which is a line of the group', async () => {
		const page = [
			'<script>',
			"	import Choice from '@deducoder/telar/components/Choice.svelte';",
			"	import Checkbox from '@deducoder/telar/components/Checkbox.svelte';",
			"	import Switch from '@deducoder/telar/components/Switch.svelte';",
			'</script>',
			'<div class="t-group">',
			'	<Choice label="Entrega" {options} />',
			'	<Checkbox label="Acepto los términos" />',
			'	<Switch label="Avisos" />',
			'</div>',
			'<Choice label="Entrega" {options} />'
		].join('\n');
		expect(await found({ 'a.svelte': page }, none)).toEqual([`a.svelte:7 Choice ${GROUPED}`, `a.svelte:8 Checkbox ${GROUPED}`]);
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
					"<script>\n\tlet toast = $state(null);\n\tconst undo = () => (toast = { id: 1, tone: 'success', text: 'Quitado', undoLabel: 'Deshacer', onundo: () => { back(); } });\n\tconst other = () => {\n\t\ttoast = {\n\t\t\tid: 2,\n\t\t\ttone: 'info',\n\t\t\ttext: 'Archivado',\n\t\t\tonundo: restore\n\t\t};\n\t};\n</script>\n<RemovedPlace name=\"Uno\" undoLabel=\"Deshacer\" undoName=\"Deshacer quitar Uno\" removedLabel=\"Quitado\" onundo={restore} />\n"
			},
			telar()
		);
		expect(uses.map((use) => use.split(' ').slice(0, 2).join(' '))).toEqual(['src/a.svelte:3 Toast.undoLabel', 'src/a.svelte:3 Toast.onundo', 'src/a.svelte:9 Toast.onundo']);
		expect(uses[0]).toMatch(/is removed in v0\.13\.0: use RemovedPlace/);
	});

	it('finds the action of the toast helper in the tests of a product, and not an action of its own', async () => {
		const uses = await found(
			{
				'tests/a.test.ts': "import { toast } from '@deducoder/telar/testing';\nconst told = toast(page);\nawait told.shown();\nawait told.action();\nawait toast(page).action();\n",
				'tests/b.test.ts': "import { menu } from './menu';\nawait menu(page).action();\n"
			},
			telar()
		);
		expect(uses.map((use) => use.split(' ').slice(0, 2).join(' '))).toEqual(['tests/a.test.ts:4 ToastHelper.action', 'tests/a.test.ts:5 ToastHelper.action']);
	});
});

describe('telar-check finds the names that the tones of a notice and a toast had, removed in v0.16.0', () => {
	const telar = () => loadNames(join(import.meta.dirname, '..'));
	const script = "<script>\n\timport Notice from '@deducoder/telar/components/Notice.svelte';\n</script>\n";

	it('finds ok and error in the tone of a Notice, written or chosen, with its line, and says what to use', async () => {
		const page = `${script}<Notice tone="ok" title="x" />\n<Notice\n\ttitle="x"\n\ttone={'error'} />\n<Notice tone={done ? 'ok' : 'info'} title="x" />\n`;
		expect(await found({ 'src/a.svelte': page }, telar())).toEqual([
			'src/a.svelte:4 Notice.tone.ok is removed in v0.16.0: use tone.success',
			'src/a.svelte:7 Notice.tone.error is removed in v0.16.0: use tone.danger',
			'src/a.svelte:8 Notice.tone.ok is removed in v0.16.0: use tone.success'
		]);
	});

	it('finds them in the message of a toast and in its type, in any file of code', async () => {
		const code = "let toast: { id: number; tone: 'ok' | 'info'; text: string } | null = null;\ntoast = { id: 1, tone: 'ok', text: 'Guardado' };\ntoast = {\n\tid: 2,\n\ttone: failed ? \"error\" : 'info',\n\ttext\n};\n";
		expect(await found({ 'src/toast.ts': code }, telar())).toEqual([
			'src/toast.ts:1 Toast.tone.ok is removed in v0.16.0: use tone.success',
			'src/toast.ts:2 Toast.tone.ok is removed in v0.16.0: use tone.success',
			'src/toast.ts:5 Toast.tone.error is removed in v0.16.0: use tone.danger'
		]);
	});

	it('does not take for them the names of today, a value that is only compared, nor an ok of something else', async () => {
		const page = `${script}<Notice tone="success" title="ok" />\n<Notice tone={state === 'ok' ? 'success' : 'danger'} title="x" />\n<Meter tone="ok" />\n`;
		const code = "const toast = { id: 1, tone: state === 'error' ? 'danger' : 'success', text: 'ok' };\nconst row = { tone: 'ok', size: 2 };\nconst answer = { status: 'ok', text: 'x' };\n";
		expect(await found({ 'src/a.svelte': page, 'src/b.ts': code }, telar())).toEqual([]);
	});

	const toast = (name: string, line = 1) => `src/a.ts:${line} Toast.tone.${name} is removed in v0.16.0: use tone.${name === 'ok' ? 'success' : 'danger'}`;

	it('does not take for the tone of a toast a value that is compared from the left', async () => {
		expect(await found({ 'src/a.ts': "show({ id: 1, tone: 'ok' === state ? 'success' : 'danger', text });\n" }, telar())).toEqual([]);
	});

	it('does not take for the tone of a toast a value that is only asked for in a list or given to a function', async () => {
		expect(await found({ 'src/a.ts': "show({ id: 1, tone: ['ok'].includes(state) ? 'success' : 'danger', text });\nshow({ id: 2, tone: toneOf('error'), text });\n" }, telar())).toEqual([]);
	});

	it('does not take the end of a condition named tone for the tone of a toast', async () => {
		expect(await found({ 'src/a.ts': "show({ id: 1, tone: tone ? tone : 'info', text: tone ? tone : 'ok' });\n" }, telar())).toEqual([]);
	});

	it('finds the tone of a toast after a condition that has commas, braces or strings of its own', async () => {
		const code = "show({ id: 1, tone: saved(a, b) ? 'ok' : 'info', text });\nshow({ id: 2, tone: same({ a, b }) ? 'info' : 'error', text: 'a }' });\n";
		expect(await found({ 'src/a.ts': code }, telar())).toEqual([toast('ok'), toast('error', 2)]);
	});

	it('finds the tone of a toast with its key between quotes', async () => {
		expect(await found({ 'src/a.ts': "show({ 'id': 1, 'tone': 'ok', 'text': 'Guardado' });\n" }, telar())).toEqual([toast('ok')]);
	});

	it('finds the tone of a toast written with a type, as a template or in the type of a message', async () => {
		const code = "show({ id: 1, tone: 'ok' as const, text });\nshow({ id: 2, tone: `error`, text });\ninterface Message {\n\ttone?: 'info' | 'ok';\n\ttext: string;\n}\n";
		expect(await found({ 'src/a.ts': code }, telar())).toEqual([toast('ok'), toast('error', 2), toast('ok', 4)]);
	});

	it('finds the tone of a toast in the markup of a page, with its line', async () => {
		const page = "<script>\n\timport Toast from '@deducoder/telar/components/Toast.svelte';\n</script>\n\n<Toast toast={{ id: 1, tone: 'ok', text: 'Guardado' }} />\n";
		expect(await found({ 'src/a.svelte': page }, telar())).toEqual(['src/a.svelte:5 Toast.tone.ok is removed in v0.16.0: use tone.success']);
	});

	/** What `scan` says of one file: its uses and whether it could not read it. */
	const read = async (name: string, code: string) => {
		const { uses, unreadable } = await scan([product({ [name]: code })], await telar());
		return { uses: uses.length, unreadable: unreadable.length };
	};

	it('does not stop at a script that returns at its top level and only has a word that ends in tone', async () => {
		expect(await read('src/a.cjs', "const milestone = { label: 'error' };\nif (!milestone) return;\n")).toEqual({ uses: 0, unreadable: 0 });
	});

	it('does not stop at a file with a syntax the reader does not know and an ok that is not a tone', async () => {
		expect(await read('src/a.ts', "using file = open();\nconst stone = 'ok';\nconst row = { stone: 'ok', 'data-tone': 'ok', text: '' };\n")).toEqual({ uses: 0, unreadable: 0 });
	});

	it('still stops at a file it cannot read that gives a tone to a message, with its key plain, between quotes or optional', async () => {
		for (const key of ['tone', "'tone'", '"tone"', 'tone?', 'tone ']) expect(await read('src/a.ts', `using file = open();\nshow({ ${key}: 'ok', text: 'Guardado' });\n`), key).toEqual({ uses: 0, unreadable: 1 });
	});

	it('says which file it could not read for the tone of a toast, and reads one that has nothing to do with it by line', async () => {
		const dir = product({ 'src/a.ts': "show({ tone: 'ok', text: );\n", 'src/b.ts': 'show({ text: );\n' });
		const { uses, unreadable } = await scan([dir], await telar());
		expect(uses).toEqual([]);
		expect(unreadable.map((one) => one.file.slice(dir.length + 1))).toEqual(['src/a.ts']);
	});
});

describe('telar-check finds the fields that Field replaces, removed in v0.16.0', () => {
	it('lists each file that imports it, of Svelte or of code, with its line and what replaces it', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		expect(telar.gone.find((one) => one.name.startsWith('PasswordField'))).toMatchObject({ name: 'PasswordField', replacedBy: 'Field with type="password"', removedIn: '0.16.0', state: 'removed' });
		expect(
			await found(
				{
					'src/login.svelte': "<script>\n\timport PasswordField from '@deducoder/telar/components/PasswordField.svelte';\n</script>\n<PasswordField showLabel=\"Mostrar\" hideLabel=\"Ocultar\" />\n",
					'src/lazy.ts': "const field = () => import('@deducoder/telar/components/PasswordField.svelte');\n",
					'src/own.svelte': "<script>\n\timport PasswordField from '$lib/PasswordField.svelte';\n</script>\n<PasswordField />\n"
				},
				{ ...telar, internal: [] }
			)
		).toEqual(['src/lazy.ts:1 PasswordField is removed in v0.16.0: use Field with type="password"', 'src/login.svelte:2 PasswordField is removed in v0.16.0: use Field with type="password"']);
	});

	it('lists SecondLanguageList, and the props and the type that TextArea and RangeField no longer take, and nothing of what they keep', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		const page = [
			'<script>',
			"\timport SecondLanguageList from '@deducoder/telar/components/SecondLanguageList.svelte';",
			"\timport TextArea from '@deducoder/telar/components/TextArea.svelte';",
			"\timport RangeField from '@deducoder/telar/components/RangeField.svelte';",
			'</script>',
			'<TextArea label="Nota" invalid="Falta la nota." />',
			'<TextArea label="Nota" error="Falta la nota." />',
			'<RangeField type="text" label="Turno" bind:start bind:end />',
			'<RangeField type="date" label="Vigencia" icon={calendar} bind:start bind:end />',
			'<RangeField type="date" label="Vigencia" invalid="Se encima." bind:start bind:end />',
			''
		].join('\n');
		const lines = await found({ 'src/a.svelte': page }, { ...telar, internal: [] });
		expect(lines.map((line) => line.replace(/: use .*/, ''))).toEqual([
			'src/a.svelte:2 SecondLanguageList is removed in v0.16.0',
			'src/a.svelte:6 TextArea.invalid is removed in v0.16.0',
			'src/a.svelte:8 RangeField.type.text is removed in v0.16.0',
			'src/a.svelte:9 RangeField.icon is removed in v0.16.0'
		]);
	});
});

describe('telar-check finds the pieces that Choice replaces, removed in v0.16.0', () => {
	it('lists where OneChoice and MultiChoice are imported and where an OptionGroup is drawn in rows, and none of its other kinds', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		const page = [
			'<script>',
			"\timport MultiChoice from '@deducoder/telar/components/MultiChoice.svelte';",
			"\timport OneChoice from '@deducoder/telar/components/OneChoice.svelte';",
			"\timport OptionGroup from '@deducoder/telar/components/OptionGroup.svelte';",
			'</script>',
			'<OptionGroup kind="rows" label="Plan" {options} bind:value={plan} />',
			'<OptionGroup kind="tiles" label="Letra" {options} bind:value={font} />',
			''
		].join('\n');
		const why = 'is removed in v0.16.0: use Choice';
		expect(await found({ 'src/a.svelte': page }, { ...telar, internal: [] })).toEqual([`src/a.svelte:2 MultiChoice ${why} with multiple`, `src/a.svelte:3 OneChoice ${why}`, `src/a.svelte:6 OptionGroup.kind.rows ${why}`]);
	});
});

describe('telar-check finds the floating button, removed in v0.15.0', () => {
	it('lists each file that imports it or writes one of its classes, with its line', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		expect(
			await found(
				{
					'src/list.svelte': "<script>\n\timport Fab from '@deducoder/telar/components/Fab.svelte';\n</script>\n<Fab label=\"Crear\" icon=\"M0 0\" />\n",
					'src/own.svelte': '<button class="t-btn t-fab">Crear</button>\n'
				},
				{ ...telar, internal: [] }
			)
		).toEqual([
			'src/list.svelte:2 Fab is removed in v0.15.0: use TabScreen with actions: create lives in the header',
			'src/own.svelte:1 t-fab is removed in v0.15.0: use TabScreen with actions: create lives in the header'
		]);
	});
});

describe('telar-check finds what v0.16.0 removes', () => {
	it('lists each file that imports ActionSheet, writes its class or gives HeadPill its actions, with its line', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		expect(
			await found(
				{
					'src/list.svelte': "<script>\n\timport ActionSheet from '@deducoder/telar/components/ActionSheet.svelte';\n</script>\n<ActionSheet {actions} title=\"Elemento\" />\n",
					'src/own.css': '.page{color:red}\n.t-actsheet{padding:0}\n',
					'src/page.svelte': "<script>\n\timport HeadPill from '@deducoder/telar/components/HeadPill.svelte';\n</script>\n<HeadPill label=\"Acciones\" {actions} />\n<HeadPill label=\"Acciones\"><button type=\"button\">Leer</button></HeadPill>\n"
				},
				{ ...telar, internal: [] }
			)
		).toEqual([
			'src/list.svelte:2 ActionSheet is removed in v0.16.0: use Sheet with your own buttons, or Menu where you want a menu',
			'src/own.css:2 t-actsheet is removed in v0.16.0: use Sheet with your own buttons, or Menu where you want a menu',
			'src/page.svelte:4 HeadPill.actions is removed in v0.16.0: use children: your own buttons inside HeadPill'
		]);
	});
});

describe('telar-check finds the helper actionSheet of the tests, which v0.16.0 removes', () => {
	const telar = () => ({ ...loadNames(join(import.meta.dirname, '..')), internal: [] });
	const why = 'actionSheet is removed in v0.16.0: use sheet or menu, for the piece you draw now';

	it('finds it in each way of importing it, with its line', async () => {
		expect(
			await found(
				{
					'tests/a.test.ts': "import { expect } from 'vitest';\nimport {\n\tsheet,\n\tactionSheet as actions\n} from '@deducoder/telar/testing';\n",
					'tests/b.test.js': "const { actionSheet } = await import('@deducoder/telar/testing');\n",
					'tests/c.test.ts': "import * as telar from '@deducoder/telar/testing';\n\nawait telar.actionSheet(page, 'Opciones').open();\n",
					'tests/d.ts': "export { actionSheet } from 'telar/testing';\n"
				},
				telar()
			)
		).toEqual([`tests/a.test.ts:4 ${why}`, `tests/b.test.js:1 ${why}`, `tests/c.test.ts:3 ${why}`, `tests/d.ts:1 ${why}`]);
	});

	it('leaves alone one of the product, and the other helpers', async () => {
		const code = "import { sheet, menu } from '@deducoder/telar/testing';\nimport { actionSheet } from './own';\nconst open = own.actionSheet;\nawait actionSheet(page);\n";
		expect(await found({ 'tests/a.test.ts': code }, telar())).toEqual([]);
	});
});

describe('telar-check finds what a RangeField no longer takes since v0.16.0', () => {
	const telar = () => ({ ...loadNames(join(import.meta.dirname, '..')), internal: [] });
	const page = (...lines: string[]) => ["<script>import RangeField from '@deducoder/telar/components/RangeField.svelte';</script>", ...lines, ''].join('\n');

	it('finds a number written as a text in its start and its end, in the types of a number', async () => {
		const why = 'is a number with type quantity, number, money or percent since v0.16.0: write it between braces, without quotes';
		expect(
			await found({ 'src/a.svelte': page('<RangeField type="number" start="10" end={20} />', '<RangeField', '\ttype={wide ? "money" : "percent"}', "\tend={'5'}", '/>', '<RangeField type="quantity" start={one ? "1" : 2} />') }, telar())
		).toEqual([`src/a.svelte:2 RangeField.start ${why}`, `src/a.svelte:5 RangeField.end ${why}`, `src/a.svelte:7 RangeField.start ${why}`]);
	});

	it('finds a written type that is not one of its six, once', async () => {
		const why = 'takes only quantity, number, money, percent, date or time since v0.16.0';
		expect(await found({ 'src/a.svelte': page('<RangeField type="email" />', '<RangeField type={long ? "datetime-local" : "date"} />', '<RangeField type="text" start="a" />') }, telar())).toEqual([
			`src/a.svelte:2 RangeField.type ${why}`,
			`src/a.svelte:3 RangeField.type ${why}`,
			'src/a.svelte:4 RangeField.type.text is removed in v0.16.0: use quantity, number, money, percent, date or time'
		]);
	});

	it('leaves alone a day or a time, a number, and what comes in a variable', async () => {
		const lines = ['<RangeField type="date" start="2026-12-01" end="2026-12-31" />', '<RangeField type="time" start="09:00" />', '<RangeField type="money" start={10} bind:end />', '<RangeField {type} {start} end={last} />'];
		expect(await found({ 'src/a.svelte': page(...lines) }, telar())).toEqual([]);
	});
});

describe('telar-check finds the code, the stamps, the wallet and the camera that v0.16.0 removes', () => {
	it('lists each import and each class with its line and what to use, or that it is of the product now', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		const own = 'use no piece of Telar: copy it from v0.15.0 into your code';
		const script = ['CodeDisplay', 'StampCard', 'WalletButton', 'Scanner'].map((name) => `import ${name} from '@deducoder/telar/components/${name}.svelte';\n`).join('');
		expect(await found({ 'src/code.ts': script, 'src/own.css': '.t-code-v{gap:0}\n.t-stamp{color:red}\n.t-qrgrid{gap:0}\n.t-qrtile{padding:0}\n.t-code-input{gap:0}\n' }, { ...telar, internal: [] })).toEqual([
			'src/code.ts:1 CodeDisplay is removed in v0.16.0: use QrCode and CopyButton, with the written code in your own markup',
			`src/code.ts:2 StampCard is removed in v0.16.0: ${own}`,
			`src/code.ts:3 WalletButton is removed in v0.16.0: ${own}`,
			`src/code.ts:4 Scanner is removed in v0.16.0: ${own}`,
			'src/own.css:1 t-code-v is removed in v0.16.0: use QrCode and CopyButton, with the written code in your own markup',
			`src/own.css:2 t-stamp is removed in v0.16.0: ${own}`,
			'src/own.css:3 t-qrgrid is removed in v0.16.0: use no class: copy its rules from v0.15.0 into your code',
			'src/own.css:4 t-qrtile is removed in v0.16.0: use QrCode'
		]);
	});
});

describe('telar-check finds the tracker, the public header and the old names that v0.16.0 removes', () => {
	it('lists each one with its line and what to use, and not the names of today', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		const own = 'use no piece of Telar: copy it from v0.15.0 into your code';
		const from = (name: string) => `import ${name} from '@deducoder/telar/components/${name}.svelte';\n`;
		const page = `<script>\n${from('Tracker')}${from('PubHead')}${from('OnThisPage')}</script>\n<OnThisPage where="A / B" />\n<OnThisPage breadcrumbs={levels} breadcrumbsLabel="x" />\n`;
		const css = '.t-tracker-r{gap:0}\n.t-pubhead{gap:0}\n.t-notice--ok{gap:0}\n.t-notice--error{gap:0}\n.t-notice--success{gap:0}\n';
		expect(await found({ 'src/a.svelte': page, 'src/b.css': css }, telar)).toEqual([
			'src/a.svelte:2 Tracker is removed in v0.16.0: use Steps',
			`src/a.svelte:3 PubHead is removed in v0.16.0: ${own}`,
			'src/a.svelte:6 OnThisPage.where is removed in v0.16.0: use breadcrumbs with breadcrumbsLabel',
			'src/b.css:1 t-tracker-r is removed in v0.16.0: use Steps',
			`src/b.css:2 t-pubhead is removed in v0.16.0: ${own}`,
			'src/b.css:3 t-notice--ok is removed in v0.16.0: use t-notice--success',
			'src/b.css:4 t-notice--error is removed in v0.16.0: use t-notice--danger'
		]);
	});
});

describe('telar-check finds the photo cards, the rows that sell and the old props of Card that v0.16.0 removes', () => {
	it('lists each one with its line and what to use, or that it is of the product now, and nothing of what stays', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		const own = 'use no piece of Telar: copy it from v0.15.0 into your code';
		const rules = 'use no class: copy its rules from v0.15.0 into your code';
		const from = (name: string) => `import ${name} from '@deducoder/telar/components/${name}.svelte';\n`;
		const page = `<script>\n${from('CardRow')}${from('OverviewCard')}${from('Card')}${from('RemovedPlace')}</script>\n<Card title="Uno" detail="Hoy" help="Al llegar" current {options} />\n<Card title="Uno" time="Hoy" />\n<Card title="Uno" summary="Dos" />\n<Card title="Uno" total="$5" />\n<Card title="Uno" totalLabel="Total" />\n<Card title="Uno" totalHelp="Al llegar" />\n<Card title="Uno" {end} />\n<Card title="Uno" fixed />\n<RemovedPlace shape="card" />\n<RemovedPlace shape="line" />\n<RemovedPlace shape="row" />\n`;
		const stays = ['t-card', 't-card-head', 't-card-body', 't-card-foot', 't-card--open', 't-row', 't-row-open', 't-total', 't-dots', 't-removed', 't-removed-undo'].map((name) => `.${name}{gap:0}`).join('');
		const gone = ['t-card--sell', 't-card-ph', 't-card-tag', 't-card-foot-sell', 't-card-desc', 't-card-price', 't-card--wide', 't-card-plate', 't-card--side', 't-card--side-sm', 't-card-b', 't-cardgrid', 't-detail-price', 't-row--sell', 't-row-b', 't-row-n', 't-row-tags', 't-row-price', 't-thumb-empty', 't-card--anil', 't-card--teja', 't-card--encino', 't-card--fixed', 't-card-clip', 't-removed-over'];
		const row = ['t-cardrow', 't-cardrow--full', 't-cardrow--small', 't-card--feature'];
		const css = [stays, ...[...gone, ...row, 't-card--compact', 't-card--overview'].map((name) => `.${name}{gap:0}`)].join('\n') + '\n';
		const at = (file: string, line: number, name: string, use: string) => `${file}:${line} ${name} is removed in v0.16.0: ${use}`;
		expect(await found({ 'src/a.svelte': page, 'src/b.css': css }, telar)).toEqual([
			at('src/a.svelte', 2, 'CardRow', own),
			at('src/a.svelte', 3, 'OverviewCard', 'use Card and Figures'),
			at('src/a.svelte', 8, 'Card.time', 'use detail'),
			at('src/a.svelte', 9, 'Card.summary', 'use children: write it in the content'),
			at('src/a.svelte', 10, 'Card.total', 'use children: write it in the content, with t-total for the same drawing'),
			at('src/a.svelte', 11, 'Card.totalLabel', 'use children: write it in the content, with the total'),
			at('src/a.svelte', 12, 'Card.totalHelp', 'use children: write it in the content, with the total'),
			at('src/a.svelte', 13, 'Card.end', 'use options, or status for a status badge'),
			at('src/a.svelte', 14, 'Card.fixed', 'use no prop, as the card is as tall as its content: delete it'),
			at('src/a.svelte', 15, 'RemovedPlace.shape.card', 'use no shape: the place of a photo card is of your code'),
			...gone.map((name, index) => at('src/b.css', index + 2, name, rules)),
			...row.map((name, index) => at('src/b.css', gone.length + index + 2, name, own)),
			at('src/b.css', gone.length + row.length + 2, 't-card--compact', 'use Card, with its title and its fields in the content'),
			at('src/b.css', gone.length + row.length + 3, 't-card--overview', 'use Card and Figures')
		]);
	});
});

describe('telar-check finds SheetDelete and the fixed form of SidePanel that v0.16.0 removes', () => {
	it('lists each prop with its line and what to use, and nothing of the panel with zones', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		const from = (name: string) => `import ${name} from '@deducoder/telar/components/${name}.svelte';\n`;
		const uses: [string, string][] = [
			['title="Uno"', 'use header, children and footer'],
			['time="Hoy"', 'use header'],
			['optionsLabel="Opciones"', 'use header, with your own options button'],
			['viewLabel="Ver"', 'use Dialog with width for a wide detail'],
			['panelLabel="Panel"', 'use Dialog with width for a wide detail'],
			['closeLabel="Cerrar"', 'use header, with your own close button'],
			['{status}', 'use header or children: write it there'],
			['{actions}', 'use footer, with your buttons in a t-decide'],
			['busy', 'use no prop, as only the product closes it: do not close it while your action runs'],
			['view="dialog"', 'use Dialog with width for a wide detail'],
			['viewKey="a"', 'use no prop: keep the choice in your code'],
			['{confirmation}', 'use Dialog with role="alertdialog"'],
			['{onoptions}', 'use the onclick of your button'],
			['{onview}', 'use the onclick of your button'],
			['{onclose}', 'use the onclick of your button']
		];
		const page = `<script>\n${from('SheetDelete')}${from('SidePanel')}</script>\n<SidePanel bind:open label="Uno" width={520} {header} {footer}>Dos</SidePanel>\n${uses.map(([prop]) => `<SidePanel label="Uno" ${prop}>Dos</SidePanel>\n`).join('')}`;
		const removed = 'is removed in v0.16.0:';
		expect(await found({ 'src/a.svelte': page, 'src/b.css': '.t-btn-reason{gap:0}\n.t-sidepanel{gap:0}\n.t-sheet-delete{gap:0}\n' }, telar)).toEqual([
			`src/a.svelte:2 SheetDelete ${removed} use Sheet with a Button at the end of its content, and Dialog`,
			...uses.map(([prop, use], at) => `src/a.svelte:${at + 6} SidePanel.${/\w+/.exec(prop)![0]} ${removed} ${use}`),
			`src/b.css:3 t-sheet-delete ${removed} use t-btn-reason, with the button and its reason`
		]);
	});
});

describe('telar-check finds the check, the question and the head action of Sheet that v0.16.0 removes', () => {
	it('lists each prop with its line and what to use, and nothing of the sheet that stays', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		const uses: [string, string][] = [
			['doneLabel="Uno"', 'header, children and footer, with your form in the content and its button'],
			['doneName="Uno"', 'the aria-label of your button'],
			['doneDisabled', 'the disabled of your button'],
			['{onsubmit}', 'the onsubmit of your form'],
			['formaction="/a"', 'the action of your form'],
			['formmethod="post"', 'the method of your form, with enctype="multipart/form-data" when it has a photo'],
			['{headAction}', 'header, with your button in it'],
			['subtitle="Uno"', 'header, with your text under the title'],
			['dirty', 'beforeclose, which keeps it open with false, and Dialog to ask'],
			['discardTitle="Uno"', 'Dialog, with your question'],
			['discardMessage="Uno"', 'Dialog, with your question'],
			['discardLabel="Uno"', 'Dialog, with your button'],
			['keepLabel="Uno"', 'Dialog, with your button']
		];
		const page = `<script>\n\timport Sheet from '@deducoder/telar/components/Sheet.svelte';\n</script>\n<Sheet bind:open bind:size title="Uno" closeLabel="Cerrar" backLabel="Regresar" section busy {beforeclose} {onclose} {footer}>Dos</Sheet>\n<Sheet bind:open label="Uno" {header}>Dos</Sheet>\n${uses.map(([prop]) => `<Sheet label="Uno" ${prop}>Dos</Sheet>\n`).join('')}`;
		expect(await found({ 'src/a.svelte': page }, telar)).toEqual(uses.map(([prop, use], at) => `src/a.svelte:${at + 6} Sheet.${/\w+/.exec(prop)![0]} is removed in v0.16.0: use ${use}`));
	});
});

describe('telar-check finds the question form of Dialog that v0.16.0 removes', () => {
	it('lists each prop with its line and what to use, and nothing of the dialog that stays', async () => {
		const telar = loadNames(join(import.meta.dirname, '..'));
		const uses: [string, string][] = [
			['message="Uno"', 'header, children and footer: ask in the head, say it in the content and answer in the foot'],
			['title="Uno"', 'header for the title a person sees, and label for its name'],
			['confirmLabel="Uno"', 'footer, with your buttons in a t-decide'],
			['cancelLabel="Uno"', 'footer, with your buttons in a t-decide'],
			['destructive', 'a Button with variant="destructive" in footer, and role="alertdialog"'],
			['{onconfirm}', 'the onclick of your button'],
			['{oncancel}', 'the onclick of your button, and beforeclose for Escape and a tap out of it'],
			['id="uno"', 'a popover with the class t-dialog, only for a page without JavaScript'],
			['formaction="/a"', 'a button with formaction and the form of your form'],
			['formmethod="get"', 'the formmethod of your button']
		];
		const page = `<script>\n\timport Dialog from '@deducoder/telar/components/Dialog.svelte';\n</script>\n<Dialog bind:open label="Uno" role="alertdialog" width={560} {header} {footer} {beforeclose}>Dos</Dialog>\n${uses.map(([prop]) => `<Dialog label="Uno" ${prop}>Dos</Dialog>\n`).join('')}`;
		expect(await found({ 'src/a.svelte': page }, telar)).toEqual(uses.map(([prop, use], at) => `src/a.svelte:${at + 5} Dialog.${/\w+/.exec(prop)![0]} is removed in v0.16.0: use ${use}`));
	});
});

describe('telar-check reads a deprecation with one replacement, with several or with none', () => {
	const call = (name: string, replacement: string) => `\tdeprecated({ component: '${name}', name: '${name}', ${replacement}removedIn: '0.16.0' });\n`;
	it('says each use with every replacement it has, or with none', async () => {
		const root = product({
			'check/removed.json': '{}',
			'styles/deprecated.json': '{ "t-old": { "removedIn": "0.16.0" }, "t-tile": { "replacedBy": "One", "removedIn": "0.16.0" } }',
			'tokens/deprecated.json': '{}',
			'styles/pieces.json': '{}',
			'dist/svelte/One/One.svelte': call('One', "replacement: 'Uno', "),
			'dist/svelte/Two/Two.svelte': call('Two', "replacement: ['Uno', 'Dos'], "),
			'dist/svelte/Three/Three.svelte': call('Three', "replacement: ['Uno', 'Dos', 'Tres'], "),
			'dist/svelte/None/None.svelte': call('None', '')
		});
		const page = ['One', 'Two', 'Three', 'None'].map((name) => `import ${name} from '@deducoder/telar/components/${name}.svelte';\n`).join('') + '<p class="t-old t-tile"></p>\n';
		expect(await found({ 'a.svelte': page }, loadNames(root))).toEqual([
			'a.svelte:1 One is deprecated and removed in v0.16.0: use Uno',
			'a.svelte:2 Two is deprecated and removed in v0.16.0: use Uno and Dos',
			'a.svelte:3 Three is deprecated and removed in v0.16.0: use Uno, Dos and Tres',
			'a.svelte:4 None is deprecated and removed in v0.16.0',
			'a.svelte:5 t-old is deprecated and removed in v0.16.0',
			'a.svelte:5 t-tile is deprecated and removed in v0.16.0: use One'
		]);
	});
});

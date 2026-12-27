import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { scratchDir } from './scratch';

const root = fileURLToPath(new URL('../../', import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

/** A product that installs Telar from the package that `npm pack` makes of this repository, the same files a tag carries. */
let consumer: string;
let installed: string;

beforeAll(() => {
	consumer = scratchDir('consumer');
	writeFileSync(join(consumer, 'package.json'), JSON.stringify({ name: 'product', version: '1.0.0', private: true }));
	const packed = join(consumer, 'packed');
	mkdirSync(packed);
	const [{ filename }] = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', packed, '--ignore-scripts'], { cwd: root, encoding: 'utf8' }));
	execFileSync('npm', ['install', join(packed, filename), '--offline', '--no-audit', '--no-fund', '--legacy-peer-deps'], { cwd: consumer, stdio: 'pipe' });
	installed = join(consumer, 'node_modules', pkg.name);
});

afterAll(() => {
	rmSync(consumer, { recursive: true, force: true });
});

const resolveFromProduct = (specifier: string) => createRequire(join(consumer, 'package.json')).resolve(specifier);

describe('a product that installs Telar by its tag', () => {
	it('loads the theme boot script from the package', () => {
		const path = resolveFromProduct(`${pkg.name}/theme-boot.js`);
		expect(path.endsWith('theme-boot.js')).toBe(true);
		expect(readFileSync(path, 'utf8')).toContain('data-storage-key');
	});

	it('loads the script that holds the controls from the package', () => {
		const path = resolveFromProduct(`${pkg.name}/hold.js`);
		expect(path.endsWith('hold.js')).toBe(true);
		expect(readFileSync(path, 'utf8')).toContain('--t-hold');
	});

	it('has no floating button, removed in v0.15.0: importing Fab finds nothing', () => {
		expect(() => resolveFromProduct(`${pkg.name}/components/TabScreen.svelte`)).not.toThrow();
		expect(() => resolveFromProduct(`${pkg.name}/components/Fab.svelte`)).toThrow();
	});

	it('has no action sheet, removed in v0.16.0: importing ActionSheet finds nothing', () => {
		expect(() => resolveFromProduct(`${pkg.name}/components/Sheet.svelte`)).not.toThrow();
		expect(() => resolveFromProduct(`${pkg.name}/components/ActionSheet.svelte`)).toThrow();
	});

	it.each(['OneChoice', 'MultiChoice'])('has no %s, removed in v0.16.0: importing it finds nothing', (name) => {
		expect(() => resolveFromProduct(`${pkg.name}/components/Choice.svelte`)).not.toThrow();
		expect(() => resolveFromProduct(`${pkg.name}/components/${name}.svelte`)).toThrow();
	});

	it.each(['PasswordField', 'SecondLanguageList'])('has no %s, removed in v0.16.0: importing it finds nothing', (name) => {
		expect(() => resolveFromProduct(`${pkg.name}/components/Field.svelte`)).not.toThrow();
		expect(() => resolveFromProduct(`${pkg.name}/components/${name}.svelte`)).toThrow();
	});

	it.each(['CodeDisplay', 'StampCard', 'WalletButton', 'Scanner', 'Tracker', 'PubHead'])('has no %s, removed in v0.16.0: importing it finds nothing', (name) => {
		expect(() => resolveFromProduct(`${pkg.name}/components/QrCode.svelte`)).not.toThrow();
		expect(() => resolveFromProduct(`${pkg.name}/components/${name}.svelte`)).toThrow();
	});

	it.each(['CardRow', 'OverviewCard'])('has no %s, removed in v0.16.0: importing it finds nothing', (name) => {
		for (const stays of ['Card', 'Figures', 'PageDots']) expect(() => resolveFromProduct(`${pkg.name}/components/${stays}.svelte`), stays).not.toThrow();
		expect(() => resolveFromProduct(`${pkg.name}/components/${name}.svelte`)).toThrow();
	});

	it('has no SheetDelete, removed in v0.16.0: importing it finds nothing', () => {
		for (const stays of ['Sheet', 'Button', 'Dialog', 'SidePanel']) expect(() => resolveFromProduct(`${pkg.name}/components/${stays}.svelte`), stays).not.toThrow();
		expect(() => resolveFromProduct(`${pkg.name}/components/SheetDelete.svelte`)).toThrow();
	});

	it('loads tokens.css and telar.css', () => {
		for (const [specifier, file] of [
			[`${pkg.name}/tokens.css`, 'tokens.css'],
			[`${pkg.name}/telar.css`, 'telar.css'],
		]) {
			const path = resolveFromProduct(specifier);
			expect(path.endsWith(file), specifier).toBe(true);
			expect(statSync(path).size, specifier).toBeGreaterThan(0);
		}
	});

	it('carries the MIT license and says so in its manifest and in the lock file', () => {
		const license = readFileSync(join(installed, 'LICENSE'), 'utf8');
		expect(license).toMatch(/^MIT License\n\nCopyright \(c\) 2026 Daniel Efraín Domínguez Urbina\n\nPermission is hereby granted, free of charge,/);
		expect(license).toContain('THE SOFTWARE IS PROVIDED "AS IS"');
		expect(JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8')).license).toBe('MIT');
		expect(JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8')).packages[''].license).toBe('MIT');
	});

	it('carries every file that its README links to', () => {
		const linked = [...readFileSync(join(installed, 'README.md'), 'utf8').matchAll(/\]\((?!https?:)([^)#]+)\)/g)].map((found) => found[1]);
		expect(new Set(linked)).toEqual(new Set(['CHANGELOG.md', 'LICENSE', 'check/README.md', 'styles/README.md', 'testing/README.md', 'tokens/README.md']));
		expect(linked.filter((path) => !existsSync(join(installed, path)))).toEqual([]);
	});

	it('finds no other file of Telar published', () => {
		for (const specifier of ['tokens/tokens.json', 'tokens/css.ts', 'styles/pieces.json', 'dist/tokens.css', 'styles/telar.css']) {
			expect(() => resolveFromProduct(`${pkg.name}/${specifier}`), specifier).toThrow();
		}
		const files = readdirSync(installed, { recursive: true, withFileTypes: true })
			.filter((entry) => entry.isFile())
			.map((entry) => join(entry.parentPath, entry.name).slice(installed.length + 1))
			.sort();
		const published = files.filter((file) => !['package.json', 'README.md', 'LICENSE'].includes(file));
		expect(published.filter((file) => !file.startsWith('dist/svelte/'))).toEqual([
			'CHANGELOG.md',
			'check/README.md',
			'check/names.js',
			'check/props.js',
			'check/removed.json',
			'check/scan.js',
			'check/telar-check.js',
			'dist/tokens.css',
			'styles/README.md',
			'styles/deprecated.json',
			'styles/pieces.json',
			'styles/telar.css',
			'testing/README.md',
			'testing/index.d.ts',
			'testing/index.js',
			'testing/menu.js',
			'testing/sheet.js',
			'testing/still.js',
			'testing/tab-bar.js',
			'testing/toast.js',
			'tokens/README.md',
			'tokens/deprecated.json'
		]);
		expect(published.some((file) => file.includes('.test.'))).toBe(false);
		expect(readdirSync(join(installed, 'tokens')).sort()).toEqual(['README.md', 'deprecated.json']);
	});

	it('imports the helpers of its tests from @deducoder/telar/testing, with their types', () => {
		const run = execFileSync(process.execPath, ['--input-type=module', '-e', `import * as testing from '${pkg.name}/testing'; console.log(Object.keys(testing).join())`], { cwd: consumer, encoding: 'utf8' });
		expect(run.trim().split(',').sort()).toEqual(['menu', 'sheet', 'tabBar', 'toast']);
		// The Playwright a product has: the types of the helpers speak of its pages
		symlinkSync(join(root, 'node_modules', 'playwright-core'), join(consumer, 'node_modules', 'playwright-core'), 'dir');
		const file = join(consumer, 'screen.spec.ts');
		writeFileSync(file, `import { sheet } from '${pkg.name}/testing';\nimport type { Page } from 'playwright-core';\nexport const smoke = async (page: Page) => { const edit = sheet(page, 'Editar'); await edit.opened(); await edit.done(); await edit.closed(); };\n`);
		const program = ts.createProgram([file], { module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, strict: true, noEmit: true, skipLibCheck: true, types: [] });
		expect(ts.getPreEmitDiagnostics(program).map((one) => ts.flattenDiagnosticMessageText(one.messageText, ' '))).toEqual([]);
	});

	it('checks its own code with npx telar-check', () => {
		// The Svelte a product has: telar-check reads its pages with that compiler
		symlinkSync(join(root, 'node_modules', 'svelte'), join(consumer, 'node_modules', 'svelte'), 'dir');
		mkdirSync(join(consumer, 'src'));
		writeFileSync(join(consumer, 'src', 'page.svelte'), "<script>\n\timport Sheet from '@deducoder/telar/components/Sheet.svelte';\n</script>\n<Sheet headerEnd={x} />\n");
		const check = () => spawnSync('npx', ['--no-install', 'telar-check', 'src'], { cwd: consumer, encoding: 'utf8' });
		const used = check();
		expect(used.stdout, used.stderr).toContain('src/page.svelte:4  Sheet.headerEnd is removed in v0.7.0');
		expect(used.status).toBe(1);
		writeFileSync(join(consumer, 'src', 'page.svelte'), '<p class="t-btn">Ir</p>\n');
		const clean = check();
		expect(clean.stdout, clean.stderr).toBe('telar-check: nothing to change.\n');
		expect(clean.status).toBe(0);
	});

	it('runs no script of Telar when it installs', () => {
		const lifecycle = ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish', 'preprepare', 'postprepare'];
		expect(lifecycle.filter((name) => pkg.scripts?.[name])).toEqual([]);
		const installedManifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
		expect(lifecycle.filter((name) => installedManifest.scripts?.[name])).toEqual([]);
	});
});

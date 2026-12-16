import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { compile } from 'svelte/compiler';
import ts from 'typescript';
import { afterAll, describe, expect, it } from 'vitest';
import { components } from './components';
import { scratchDir } from './scratch';
import { buildSvelte, scratchCopy, svelteBuildDifferences } from './svelte-build';

const root = fileURLToPath(new URL('../../', import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const temporary: string[] = [];
afterAll(() => {
	for (const dir of temporary) rmSync(dir, { recursive: true, force: true });
});

/** A component that exists only in these tests: Telar publishes no component yet, so the mechanism is proved with this one, never published. */
const probe = `<script lang="ts">
	let { label }: { label: string } = $props();
</script>

<span class="t-probe">{label}</span>
`;

function packed(components: Record<string, string>): string {
	const copy = scratchCopy(root, Object.fromEntries(Object.entries(components).map(([name, source]) => [`components/${name.replace('.svelte', '')}/${name}`, source])));
	temporary.push(copy);
	buildSvelte(copy);
	return copy;
}

describe('package manifest of the Svelte components', () => {
	it('declares svelte as a peer dependency and svelte-package to build', () => {
		expect(pkg.peerDependencies?.svelte).toBeTruthy();
		expect(pkg.devDependencies?.['@sveltejs/package']).toBeTruthy();
		expect(pkg.scripts?.['build:svelte']).toMatch(/svelte-package -i components -o dist\/svelte/);
	});

	it('exports the components with their types and the svelte condition, and publishes dist/svelte', () => {
		const entry = pkg.exports?.['./components/*.svelte'];
		expect(entry).toEqual({ types: './dist/svelte/*/*.svelte.d.ts', svelte: './dist/svelte/*/*.svelte', default: './dist/svelte/*/*.svelte' });
		expect(pkg.files).toContain('dist/svelte');
	});
});

describe('dist/svelte is what svelte-package generates from components/', () => {
	it('matches in this repository', () => {
		expect(svelteBuildDifferences(root)).toEqual([]);
	});

	it('fails when a component has no generated copy', () => {
		const copy = scratchCopy(root, { 'components/Probe/Probe.svelte': probe });
		temporary.push(copy);
		expect(svelteBuildDifferences(copy)).toEqual(['missing: Probe/Probe.svelte', 'missing: Probe/Probe.svelte.d.ts']);
	});

	it('passes once it is generated and fails again when the component changes', () => {
		const copy = packed({ 'Probe.svelte': probe });
		expect(svelteBuildDifferences(copy)).toEqual([]);
		writeFileSync(join(copy, 'components/Probe/Probe.svelte'), probe.replace('t-probe', 't-other'));
		expect(svelteBuildDifferences(copy)).toEqual(['changed: Probe/Probe.svelte']);
		// It runs svelte-package three times in a row, which does not fit in the 30 s of the rest while the whole suite is running
	}, 90000);

	it('fails when dist/svelte keeps a file whose component is gone', () => {
		const copy = packed({ 'Probe.svelte': probe });
		rmSync(join(copy, 'components/Probe/Probe.svelte'));
		expect(svelteBuildDifferences(copy)).toEqual(['extra: Probe/Probe.svelte', 'extra: Probe/Probe.svelte.d.ts']);
	});

	it('leaves no copy of its own behind, even when the build fails', () => {
		const copies = () => readdirSync(tmpdir()).filter((name) => name.startsWith('telar-svelte-')).length;
		const broken = scratchCopy(root, { 'components/Probe/Probe.svelte': '{#if open}<p>' });
		temporary.push(broken);
		const before = copies();
		// The copy goes in a finally: the build that fails proves it for the one that passes too
		expect(() => svelteBuildDifferences(broken)).toThrow();
		expect(copies()).toBe(before);
	}, 90000);

	it('publishes no component of the tests', () => {
		expect(existsSync(join(root, 'components', 'Probe'))).toBe(false);
		expect(existsSync(join(root, 'dist', 'svelte', 'Probe'))).toBe(false);
	});
});

describe('a product that installs a Telar package with a component packaged like the tag does', () => {
	const copy = packed({ 'Probe.svelte': probe });
	const consumer = scratchDir('consumer');
	temporary.push(consumer);
	writeFileSync(join(consumer, 'package.json'), JSON.stringify({ name: 'product', version: '1.0.0', private: true }));
	const out = join(consumer, 'packed');
	mkdirSync(out);
	const [{ filename }] = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', out, '--ignore-scripts'], { cwd: copy, encoding: 'utf8' }));
	execFileSync('npm', ['install', join(out, filename), '--offline', '--no-audit', '--no-fund', '--legacy-peer-deps'], { cwd: consumer, stdio: 'pipe' });
	const installed = join(consumer, 'node_modules', pkg.name);
	const resolve = (specifier: string) => createRequire(join(consumer, 'package.json')).resolve(specifier);

	it('imports the component by its public export and it loads', () => {
		const path = resolve(`${pkg.name}/components/Probe.svelte`);
		expect(path.endsWith('dist/svelte/Probe/Probe.svelte')).toBe(true);
		const { js } = compile(readFileSync(path, 'utf8'), { filename: path });
		expect(js.code).toContain('t-probe');
	});

	it('imports every component of Telar by the same path as always, with its types, from the folder it has now', () => {
		const names = components(root).map(({ name }) => name);
		expect(names.length).toBeGreaterThanOrEqual(50);
		for (const name of names) {
			const specifier = `${pkg.name}/components/${name}.svelte`;
			const path = resolve(specifier);
			expect(path.endsWith(`dist/svelte/${name}/${name}.svelte`), name).toBe(true);
			expect(existsSync(path), name).toBe(true);
			const types = ts.resolveModuleName(specifier, join(consumer, 'product.ts'), { moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, customConditions: ['svelte'] }, ts.sys);
			expect(types.resolvedModule?.resolvedFileName.endsWith(`dist/svelte/${name}/${name}.svelte.d.ts`), name).toBe(true);
		}
	});

	it('imports the two public helpers by their own path, out of shared', () => {
		for (const name of ['hold.js', 'theme-boot.js']) {
			const path = resolve(`${pkg.name}/${name}`);
			expect(path.endsWith(`dist/svelte/shared/${name}`), name).toBe(true);
			expect(existsSync(path), name).toBe(true);
		}
	});

	it('gets its types', () => {
		const types = readFileSync(join(installed, 'dist/svelte/Probe/Probe.svelte.d.ts'), 'utf8');
		expect(types).toMatch(/label: string/);
		const exported = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8')).exports['./components/*.svelte'];
		expect(existsSync(join(installed, exported.types.replaceAll('*', 'Probe')))).toBe(true);
	});

	it('runs no script of Telar when it installs and carries only the QR generator and the scanner library, pinned to exact versions', () => {
		const manifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
		const lifecycle = ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish', 'preprepare', 'postprepare'];
		expect(lifecycle.filter((name) => manifest.scripts?.[name])).toEqual([]);
		expect(Object.keys(manifest.dependencies ?? {})).toEqual(['jsqr', 'qrcode-generator']);
		for (const version of Object.values<string>(manifest.dependencies)) expect(version).toMatch(/^\d+\.\d+\.\d+$/);
	});

	it('finds no file of Telar outside exports', () => {
		for (const specifier of ['dist/svelte/Probe/Probe.svelte', 'components/Probe/Probe.svelte', 'components/Probe.svelte.d.ts', 'components/Probe.ts', 'components/Probe.svelte.d']) {
			expect(() => resolve(`${pkg.name}/${specifier}`), specifier).toThrow();
		}
		expect(existsSync(join(installed, 'components'))).toBe(false);
	});
});

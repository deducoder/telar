import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

/** A product that installs Telar from the package that `npm pack` makes of this repository, the same files a tag carries. */
let consumer: string;
let installed: string;

beforeAll(() => {
	consumer = mkdtempSync(join(tmpdir(), 'telar-consumer-'));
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

	it('finds no other file of Telar published', () => {
		for (const specifier of ['tokens/tokens.json', 'tokens/css.ts', 'styles/pieces.json', 'dist/tokens.css', 'styles/telar.css']) {
			expect(() => resolveFromProduct(`${pkg.name}/${specifier}`), specifier).toThrow();
		}
		const files = readdirSync(installed, { recursive: true, withFileTypes: true })
			.filter((entry) => entry.isFile())
			.map((entry) => join(entry.parentPath, entry.name).slice(installed.length + 1))
			.sort();
		const published = files.filter((file) => !['package.json', 'README.md'].includes(file));
		expect(published.filter((file) => !file.startsWith('dist/svelte/'))).toEqual(['dist/tokens.css', 'styles/telar.css']);
		expect(published.some((file) => file.includes('.test.'))).toBe(false);
		expect(existsSync(join(installed, 'tokens'))).toBe(false);
	});

	it('runs no script of Telar when it installs', () => {
		const lifecycle = ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish', 'preprepare', 'postprepare'];
		expect(lifecycle.filter((name) => pkg.scripts?.[name])).toEqual([]);
		const installedManifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
		expect(lifecycle.filter((name) => installedManifest.scripts?.[name])).toEqual([]);
	});
});

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { ENTRIES, exportsOutsideEntries, tokensUsingStyles } from './layout';

const root = fileURLToPath(new URL('../../', import.meta.url));
const temporary: string[] = [];

function repository(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), 'telar-layout-'));
	temporary.push(dir);
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	return dir;
}

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('package manifest', () => {
	const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

	it('declares version 0.1.0', () => {
		expect(pkg.version).toBe('0.1.0');
	});

	it('exports only tokens.css and telar.css', () => {
		expect(Object.keys(pkg.exports ?? {}).sort()).toEqual([...ENTRIES].sort());
	});
});

describe('tokens never use styles', () => {
	it('finds nothing in this repository', () => {
		expect(tokensUsingStyles(root)).toEqual([]);
	});

	it('names a file of tokens/ that refers to styles/', () => {
		const dir = repository({
			'tokens/build.ts': "import '../styles/telar.css';\n",
			'tokens/tokens.json': '{}\n',
			'styles/telar.css': '',
		});
		expect(tokensUsingStyles(dir)).toEqual(['tokens/build.ts']);
	});

	it('names a file that refers to the styles folder without a trailing slash', () => {
		const dir = repository({
			'tokens/build.ts': "import entry from '../styles';\n",
			'styles/index.ts': '',
		});
		expect(tokensUsingStyles(dir)).toEqual(['tokens/build.ts']);
	});
});

describe('exports publish only the two entries', () => {
	it('finds nothing in this manifest', () => {
		const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
		expect(exportsOutsideEntries(pkg)).toEqual([]);
	});

	it('names an export that is not tokens.css or telar.css', () => {
		const exports = {
			'./tokens.css': './dist/tokens.css',
			'./telar.css': './styles/telar.css',
			'./extra.js': './tokens/build.js',
		};
		expect(exportsOutsideEntries({ exports })).toEqual(['./extra.js']);
	});
});

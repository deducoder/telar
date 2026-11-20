import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { writeTokensCss } from './build.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const temporary: string[] = [];

function repositoryWithTokens(): string {
	const dir = mkdtempSync(join(tmpdir(), 'telar-tokens-'));
	temporary.push(dir);
	mkdirSync(join(dir, 'tokens'));
	cpSync(join(here, 'tokens.json'), join(dir, 'tokens', 'tokens.json'));
	return dir;
}

/** The name of every token of tokens.json, listed here on its own so the test does not depend on the generator. */
function tokenNames(tokens: any): string[] {
	const named = (list: { name: string }[]) => list.map((token) => token.name);
	return [
		...named(tokens.color.brand),
		...named(tokens.color.primitives),
		...named(tokens.color.roles),
		...named(tokens.elevation),
		...named(tokens.spacing),
		...named(tokens.radius),
		...named(tokens.motion.product).filter((name) => name !== 'toast'),
		'toast-info',
		'toast-error',
		...named(tokens.motion.editorial),
		...Object.keys(tokens.size).map((key) => `size-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`),
		'font-serif',
		'font-sans',
		'font-mono',
		'font-title',
		'font-text',
	];
}

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('tokens.css generated from tokens.json', () => {
	it('is written to dist/tokens.css with one variable per token', () => {
		const dir = repositoryWithTokens();
		writeTokensCss(dir);
		const css = readFileSync(join(dir, 'dist', 'tokens.css'), 'utf8');
		const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
		const missing = tokenNames(tokens).filter((name) => !new RegExp(`(^|[\\s;{])--${name}:`).test(css));
		expect(missing).toEqual([]);
	});
});

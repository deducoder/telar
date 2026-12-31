import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { writeTokensCss } from './build.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const temporary: string[] = [];

const real = () => JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));

/** A repository with `tokens` as its tokens.json and a good dist/tokens.css generated from the real one. */
function repositoryWith(tokens: unknown): string {
	const dir = mkdtempSync(join(tmpdir(), 'telar-validate-'));
	temporary.push(dir);
	mkdirSync(join(dir, 'tokens'));
	writeFileSync(join(dir, 'tokens', 'tokens.json'), JSON.stringify(real()));
	writeTokensCss(dir);
	writeFileSync(join(dir, 'tokens', 'tokens.json'), JSON.stringify(tokens));
	return dir;
}

const distOf = (dir: string) => readFileSync(join(dir, 'dist', 'tokens.css'), 'utf8');

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('a color token without a light or dark value', () => {
	it('fails the build and leaves dist/tokens.css as the last build that worked', () => {
		const tokens = real();
		tokens.color.roles[0].value = { light: '#ffffff' };
		const dir = repositoryWith(tokens);
		const before = distOf(dir);
		expect(() => writeTokensCss(dir)).toThrow();
		expect(distOf(dir)).toBe(before);
	});

	it('fails when elevation lacks its dark value', () => {
		const tokens = real();
		tokens.elevation[0].value = { light: 'none' };
		expect(() => writeTokensCss(repositoryWith(tokens))).toThrow();
	});
});

describe('the error of an incomplete color token', () => {
	it('names the token that lacks its dark value', () => {
		const tokens = real();
		tokens.color.roles[0].value = { light: '#ffffff' };
		expect(() => writeTokensCss(repositoryWith(tokens))).toThrow(tokens.color.roles[0].name);
	});

	it('names every incomplete token, the elevation and the role with a literal color', () => {
		const tokens = real();
		tokens.color.roles[1].value = '#ffffff';
		tokens.elevation[0].value = { dark: 'none' };
		expect(() => writeTokensCss(repositoryWith(tokens))).toThrow(new RegExp(`${tokens.color.roles[1].name}.*${tokens.elevation[0].name}|${tokens.elevation[0].name}.*${tokens.color.roles[1].name}`));
	});
});

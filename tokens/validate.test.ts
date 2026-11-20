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

	it('fails when a role writes a single literal color', () => {
		const tokens = real();
		tokens.color.roles[0].value = '#ffffff';
		expect(() => writeTokensCss(repositoryWith(tokens))).toThrow();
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

describe('tokens that may have a single value', () => {
	it('accepts the real tokens.json: palette colors and a role made only of references', () => {
		expect(() => writeTokensCss(repositoryWith(real()))).not.toThrow();
	});

	it('does not fail for spacing, radius, size or motion with a single value', () => {
		const tokens = real();
		tokens.spacing[0].value = '4px';
		tokens.radius[0].value = '8px';
		tokens.size.touchMin = '44px';
		tokens.motion.editorial[0].value = '300ms';
		expect(() => writeTokensCss(repositoryWith(tokens))).not.toThrow();
	});
});

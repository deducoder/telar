import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../../', import.meta.url);

describe('package manifest', () => {
	const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

	it('declares version 0.1.0', () => {
		expect(pkg.version).toBe('0.1.0');
	});

	it('exports only tokens.css and telar.css', () => {
		expect(Object.keys(pkg.exports ?? {}).sort()).toEqual(['./tokens.css', './telar.css'].sort());
	});
});

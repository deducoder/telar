import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));

describe('telar.css pieces from the canvas', () => {
	const css = readFileSync(join(here, 'telar.css'), 'utf8');
	const expected: string[] = JSON.parse(readFileSync(join(here, 'pieces.json'), 'utf8'));

	it('has the same .d-* pieces as the canvas', () => {
		const found = [...new Set([...css.matchAll(/\.(d-[a-z0-9_-]*[a-z0-9])/g)].map((match) => match[1]))].sort();
		expect(found).toEqual(expected);
	});
});

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));

describe('tokens.json from the canvas', () => {
	const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));

	it('is the Telar tokens file of version 0.1.0', () => {
		expect(tokens.name).toBe('Telar');
		expect(tokens.version).toBe('0.1.0');
	});

	it('has a light and a dark theme', () => {
		expect(tokens.color.themes.map((theme: { id: string }) => theme.id)).toEqual(['light', 'dark']);
	});

	it('does not declare --surface-float: a button over an image uses surface-raised', () => {
		const names = JSON.stringify(tokens);
		expect(names).not.toContain('surface-float');
		const css = readFileSync(join(here, '..', 'styles', 'telar.css'), 'utf8');
		expect(css).not.toContain('--surface-float');
		expect(css).toMatch(/\.t-iconbtn--float\{background:var\(--surface-raised\)/);
	});
});

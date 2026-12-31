import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));
const source = readFileSync(join(here, 'manual', 'pages', 'foundations', 'public-api.svelte'), 'utf8');

describe('the manual page Public API', () => {
	it('lists what a product can customize and says the rest changes without a migration', () => {
		expect(source).toContain('buildTokensCss');
		for (const level of ['--z-bar', '--z-sheet', '--z-dialog', '--z-toast']) expect(source).toContain(level);
		expect(source).toContain('Todo lo demás puede cambiar sin migración');
	});
});

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));
const source = readFileSync(join(here, 'playground', 'manual', 'pages', 'foundations', 'public-api.svelte'), 'utf8');
const pieces: Record<string, 'public' | 'internal'> = JSON.parse(readFileSync(join(here, '..', '..', 'styles', 'pieces.json'), 'utf8'));

describe('the manual page Public API', () => {
	it('is a page of the Foundations, in its own family', () => {
		expect(source).toMatch(/export const page = \{ title: 'Public API', group: 'Foundations', family: 'Contrato', order: \d+ \};/);
	});

	it('reads the scope of each piece from styles/pieces.json and writes no list of its own', () => {
		expect(source).toContain("styles/pieces.json");
		expect(source).not.toMatch(/'t-[a-z]/);
		expect(Object.values(pieces).filter((scope) => scope === 'internal').length).toBeGreaterThan(0);
	});

	it('says an internal piece is not used in the markup or in the tests of a product', () => {
		expect(source).toContain('No se usa en el marcado ni en las pruebas del producto');
	});

	it('lists what a product can customize and says the rest changes without a migration', () => {
		expect(source).toContain('buildTokensCss');
		for (const level of ['--z-bar', '--z-sheet', '--z-dialog', '--z-toast']) expect(source).toContain(level);
		expect(source).toContain('Todo lo demás puede cambiar sin migración');
	});
});

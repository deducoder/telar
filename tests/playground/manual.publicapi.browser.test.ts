import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const here = fileURLToPath(new URL('.', import.meta.url));
const pieces: Record<string, 'public' | 'internal'> = JSON.parse(readFileSync(join(here, '..', '..', 'styles', 'pieces.json'), 'utf8'));
const internal = Object.keys(pieces).filter((name) => pieces[name] === 'internal');
const open = Object.keys(pieces).filter((name) => pieces[name] === 'public');

for (const theme of ['light', 'dark'] as const) {
	describe(`the page Public API (${theme})`, () => {
		it('marks each piece as public or internal as styles/pieces.json says, and says what internal means', async () => {
			const page = await openManual('foundations/public-api', { width: 390, height: 844, touch: true, theme });
			try {
				expect(await page.raw.textContent('h1')).toBe('Public API');
				const seen = await page.raw.evaluate(() => [...document.querySelectorAll('[data-piece]')].map((row) => [row.getAttribute('data-piece'), row.getAttribute('data-scope')]));
				expect(Object.fromEntries(seen)).toEqual(pieces);
				expect(internal.length + open.length).toBe(seen.length);
				const row = page.raw.locator(`[data-piece="${internal[0]}"]`);
				expect(await row.textContent()).toContain('Interna');
				expect(await page.raw.locator('[data-internal-note]').textContent()).toContain('No se usa en el marcado ni en las pruebas del producto');
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 90000);

		it('lists the public variables and says the rest may change without a migration', async () => {
			const page = await openManual('foundations/public-api', { width: 1440, height: 900, theme });
			try {
				const names = await page.raw.evaluate(() => [...document.querySelectorAll('[data-variable]')].map((one) => one.getAttribute('data-variable')));
				for (const name of ['--z-bar', '--z-sheet', '--z-dialog', '--z-toast', '--surface', '--text']) expect(names).toContain(name);
				expect(await page.raw.locator('[data-customize]').textContent()).toContain('Todo lo demás puede cambiar sin migración');
			} finally {
				await page.close();
			}
		}, 90000);
	});
}

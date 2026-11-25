import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { boards } from './playground/manual/components';

afterAll(closeHarness);

const root = fileURLToPath(new URL('./playground/manual/pages/', import.meta.url));
/** What the page file of a board declares: the title and the sentence of its lead. */
const declared = (path: string) => {
	const source = readFileSync(join(root, `${path}.svelte`), 'utf8');
	return { title: source.match(/title: '([^']*)'/)![1], description: source.match(/description: '([^']*)'/)![1] };
};

describe('a component of the manual: its name, its board and its description', () => {
	it('shows, in every page of the components, the name, the board of the canvas and the description of the board', async () => {
		const page = await openManual('components/selection', { width: 1440, height: 900 });
		try {
			for (const one of boards) {
				await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, `doc=${one.path}`));
				await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
				const { title, description } = declared(one.path);
				expect(await page.raw.textContent('h1'), one.path).toBe(title);
				expect(await page.raw.textContent('[data-board]'), one.path).toContain(one.board);
				expect(await page.raw.textContent('p[data-description]'), one.path).toBe(description);
				expect(await page.raw.locator('p', { hasText: 'se escribe pronto' }).count(), one.path).toBe(0);
			}
		} finally {
			await page.close();
		}
	}, 120000);

	it('draws the name, the board and the description in dark on a phone without going wider than the screen', async () => {
		const page = await openManual('components/footer', { width: 390, height: 844, theme: 'dark', touch: true });
		try {
			expect(await page.raw.textContent('[data-board]')).toContain('06b Footer');
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			expect(await page.raw.locator('.telar').getAttribute('data-theme')).toBe('dark');
		} finally {
			await page.close();
		}
	}, 60000);
});

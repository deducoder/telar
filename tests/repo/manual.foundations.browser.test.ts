import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { modes, tokens, voices, type Mode } from './playground/manual/foundations/foundations';

afterAll(closeHarness);

const read = (path: string, mode: Mode, width = 1440, height = 900) => openManual(`foundations/${path}`, { width, height, theme: mode });
const fits = (page: Awaited<ReturnType<typeof read>>) => page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`;

describe('Typography', () => {
	for (const mode of modes) {
		it(`shows the three voices with their token and the stack they hold, and a sample of each in light and in dark, opened in ${mode}`, async () => {
			const page = await read('typography', mode);
			try {
				expect(await page.raw.textContent('h1')).toBe('Typography');
				const rows = await page.raw.$$eval('tr[data-font]', (nodes) => nodes.map((row) => ({ token: (row as HTMLElement).dataset.font!, value: row.querySelector('[data-value]')!.getAttribute('data-value')!, shown: row.querySelector('[data-value]')!.textContent! })));
				expect(rows.map((row) => row.token)).toEqual(['--font-title', '--font-text', '--font-mono']);
				for (const [index, voice] of voices(tokens).entries()) {
					expect(rows[index].value).toBe(voice.value);
					expect(rows[index].shown).toBe(voice.value);
				}
				// Both themes are on the page whatever the one it is open in
				const panels = await page.raw.$$eval('[data-example="families"][data-panel]', (nodes) => nodes.map((node) => ({ mode: (node as HTMLElement).dataset.panel!, background: getComputedStyle(node).backgroundColor, samples: [...node.querySelectorAll('.aa')].map((sample) => getComputedStyle(sample).fontFamily) })));
				expect(panels.map((panel) => panel.mode)).toEqual(['light', 'dark']);
				expect(panels[0].background).toBe(rgb('#f9f4ee'));
				expect(panels[1].background).toBe(rgb('#141210'));
				// The sample is set in the very font the token holds
				for (const panel of panels) expect(panel.samples.map((family) => family.replace(/"/g, ''))).toEqual(voices(tokens).map((voice) => voice.value.replace(/"/g, '')));
				expect(await fits(page)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('says each fragment of the languages with its lang attribute, in light and in dark', async () => {
		const page = await read('typography', 'light');
		try {
			const langs = await page.raw.$$eval('[data-example="languages"][data-panel] [lang]', (nodes) => nodes.map((node) => [(node.closest('[data-panel]') as HTMLElement).dataset.panel, node.getAttribute('lang')]));
			expect(langs).toEqual([['light', 'es'], ['light', 'en'], ['light', 'tzo'], ['dark', 'es'], ['dark', 'en'], ['dark', 'tzo']]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('does not scroll sideways at 390', async () => {
		const page = await read('typography', 'dark', 390, 844);
		try {
			expect(await fits(page)).toBe(true);
			expect(await page.raw.locator('[data-example="families"][data-panel]').count()).toBe(2);
		} finally {
			await page.close();
		}
	}, 60000);
});

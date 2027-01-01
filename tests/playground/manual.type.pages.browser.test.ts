import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { tokens, voices, type Mode } from './manual/foundations/foundations';

afterAll(closeHarness);

const titles = { typography: 'Typography', 'type-scale': 'Type scale' };

describe('the frame of the typography pages (TELAR-279)', () => {
	for (const [path, title] of Object.entries(titles)) {
		it(`${path} has its crumb, its title and its sections in "En esta página"`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 1440, height: 900, theme: 'light' });
			try {
				expect((await page.raw.textContent('[data-crumb]'))!.trim()).toBe(`Foundations / ${title}`);
				expect(await page.raw.textContent('main h1')).toBe(title);
				const headings = await page.raw.$$eval('main section > h2', (nodes) => nodes.map((node) => node.textContent!.trim()));
				expect(await page.raw.$$eval('aside.toc a', (nodes) => nodes.map((node) => node.textContent!.trim()))).toEqual(headings);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

const read = (path: string, theme: Mode = 'light', width = 390) => openManual(`foundations/${path}`, { width, height: 844, theme, touch: width < 720 });

describe('the voices of Typography (TELAR-279)', () => {
	it('shows each voice on one card, with its specimen in its own family, its name, role, use, token and value, once', async () => {
		const page = await read('typography');
		try {
			const cards = await page.raw.$$eval('main article[data-font]', (nodes) =>
				nodes.map((node) => ({
					token: (node as HTMLElement).dataset.font!,
					sample: node.querySelector('.aa')!.textContent,
					family: getComputedStyle(node.querySelector('.aa')!).fontFamily.replace(/"/g, ''),
					text: node.textContent!.replace(/\s+/g, ' '),
					value: node.querySelector('[data-value]')!.getAttribute('data-value')!
				}))
			);
			const fonts = voices(tokens);
			expect(cards.map((card) => card.token)).toEqual(fonts.map((font) => font.token));
			for (const [index, font] of fonts.entries()) {
				expect(cards[index].sample).toBe('Aa Ññ ¿ʼ');
				expect(cards[index].family).toBe(font.value.replace(/"/g, ''));
				expect(cards[index].value).toBe(font.value);
				for (const part of [font.name, font.token, font.value, ['Voice', 'Interface', 'Code'][index]]) expect(cards[index].text).toContain(part);
			}
			expect(cards[1].text).toContain('El énfasis va siempre en 500.');
			// One specimen per voice on the whole page
			expect(await page.raw.locator('main .aa').count()).toBe(3);
			expect(await page.raw.locator('main [data-example="families"]').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

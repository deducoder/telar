import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { overprint, show, tokens, type Mode } from './playground/manual/color/color';

afterAll(closeHarness);

const titles = { 'brand-palette': 'Brand palette', 'ui-neutrals': 'UI neutrals', 'color-roles': 'Color roles', 'accent-palette': 'Accent palette' };

describe('the frame of the color pages (TELAR-278)', () => {
	for (const [path, title] of Object.entries(titles)) {
		it(`${path} is walked like a page of a component: its route, its title and "En esta página"`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 1440, height: 900, touch: false });
			try {
				expect((await page.raw.textContent('[data-crumb]'))!.trim()).toBe(`Foundations / ${title}`);
				expect(await page.raw.textContent('h1')).toBe(title);
				await page.raw.locator('aside').getByRole('link').first().waitFor();
				const listed = (await page.raw.locator('aside').getByRole('link').allTextContents()).map((one) => one.trim());
				expect(listed).toEqual((await page.raw.locator('main h2').allTextContents()).map((one) => one.trim()));
			} finally {
				await page.close();
			}
		}, 60000);

		it(`${path} gives every rule a short title and its explanation`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 390, height: 844, touch: true });
			try {
				const rules = await page.raw.$$eval('main .rules > li', (items) => items.map((item) => ({ title: item.querySelector(':scope > b')?.textContent?.trim() ?? '', text: item.querySelector(':scope > span')?.textContent?.trim() ?? '' })));
				expect(rules.length).toBeGreaterThanOrEqual(3);
				for (const rule of rules) {
					expect(rule.title.length, rule.text).toBeGreaterThan(0);
					expect(rule.title.length, rule.title).toBeLessThanOrEqual(45);
					expect(rule.text.length, rule.title).toBeGreaterThan(rule.title.length);
				}
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('shows a contrast as a short badge that still says, for who does not see it, whether it reaches the minimum', async () => {
		const page = await openManual('foundations/color-roles', { width: 390, height: 844, touch: true });
		try {
			const badge = await page.raw.$eval('[data-role="text"] [data-ratio][data-mode="light"]', (node) => ({
				seen: [...node.childNodes].filter((child) => !(child instanceof HTMLElement && child.matches('.sr'))).map((child) => child.textContent).join('').trim(),
				said: node.querySelector('.sr')!.textContent!.trim(),
				hidden: node.querySelector('.sr')!.getBoundingClientRect().width,
				round: getComputedStyle(node).borderTopLeftRadius
			}));
			expect(badge).toEqual({ seen: '✓ 17.1:1', said: 'cumple 4.5:1', hidden: 1, round: '999px' });
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the frame the color pages share with other foundations', () => {
	for (const path of ['space', 'typography', 'type-scale', 'radius', 'layout', 'motion']) {
		it(`${path} keeps its rules as a list, and nothing in it is drawn as a color card`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 390, height: 844, theme: 'light', touch: true });
			try {
				const rules = await page.raw.$$eval('main .rules > li', (nodes) => nodes.map((node) => getComputedStyle(node).display));
				expect(rules.length).toBeGreaterThan(0);
				expect(new Set(rules)).toEqual(new Set(['list-item']));
				expect(await page.raw.$eval('main .rules', (node) => getComputedStyle(node).paddingLeft)).toBe('20px');
				const cards = await page.raw.$$eval('main div.card', (nodes) => nodes.map((node) => getComputedStyle(node).borderTopLeftRadius));
				expect(cards.filter((radius) => radius === '28px')).toEqual([]);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

const rgbOf = (hex: string) => `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`;
const brandValue = (name: string) => String(tokens.color.brand.find((one) => one.name === name)!.value);

describe('the brand rule (TELAR-278)', () => {
	for (const mode of ['light', 'dark'] as Mode[]) {
		it(`shows, over each of the five grounds, only the allowed pairs in text, icon and figure, opened in ${mode}`, async () => {
			const page = await openManual('foundations/brand-palette', { width: 390, height: 844, touch: true, theme: mode });
			try {
				const pairs = await page.raw.$$eval('[data-ground] [data-text]', (nodes) =>
					nodes.map((node) => {
						const card = node.closest<HTMLElement>('[data-ground]')!;
						const of = (part: string, style: 'color' | 'backgroundColor' | 'fill') => getComputedStyle(node.querySelector(`[data-part="${part}"]`)!)[style];
						return { ground: card.dataset.ground!, text: (node as HTMLElement).dataset.text!, said: node.textContent!, painted: getComputedStyle(card).backgroundColor, word: of('word', 'color'), icon: of('icon', 'fill'), figure: of('figure', 'backgroundColor') };
					})
				);
				const allowed = overprint(tokens).filter((one) => one.allowed);
				expect(pairs.map((one) => `${one.text} over ${one.ground}`).sort()).toEqual(allowed.map((one) => `${one.text} over ${one.ground}`).sort());
				for (const one of pairs) {
					const name = `${one.text} over ${one.ground}`;
					expect(one.painted, name).toBe(rgbOf(brandValue(one.ground)));
					for (const part of [one.word, one.icon, one.figure]) expect(part, name).toBe(rgbOf(brandValue(one.text)));
					expect(one.said, name).toContain(`${show(allowed.find((pair) => pair.text === one.text && pair.ground === one.ground)!.ratio)} : 1`);
				}
				const said = await page.raw.textContent('main');
				expect(said).toContain('Sobre Papel se usan Tinta, Añil, Teja y Encino. Sobre Tinta, Añil, Teja y Encino se usa solo Papel.');
				expect(said).toContain('Vale para texto, iconos y figuras');
				expect(said).toContain('Los estados de la interfaz conservan sus reglas');
				expect(said).not.toMatch(/Tinta sobre Teja|24 px o más, o texto/);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('is not contradicted by the minimums of Accessibility', async () => {
		const page = await openManual('foundations/accessibility', { width: 390, height: 844, touch: true });
		try {
			expect(await page.raw.textContent('main')).not.toContain('Tinta sobre Teja');
		} finally {
			await page.close();
		}
	}, 60000);
});

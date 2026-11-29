import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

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

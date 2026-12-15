import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('OverviewCard', () => {
	it('takes a long name to two lines that end before its settings, which keep their place in every state', async () => {
		const page = await openFixture('OverviewFixture', { width: 390, height: 1200, theme: behaviorThemes[0] });
		try {
			const title = await page.rect('#long h4');
			const button = await page.rect('#long .t-card-head > .t-iconbtn');
			expect(Math.round(title.height)).toBe(44);
			expect(title.right).toBeLessThanOrEqual(button.left);
			const places = [];
			for (const id of ['active', 'paused', 'scheduled', 'finished', 'long']) {
				const card = await page.rect(`#${id}`);
				const own = await page.rect(`#${id} .t-card-head > .t-iconbtn`);
				places.push([Math.round(own.top - card.top), Math.round(card.right - own.right)]);
			}
			expect(new Set(places.map(String)).size).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('keeps its three values on one line when a label takes two lines, each label starting on the same line', async () => {
		const page = await openFixture('OverviewFixture', { width: 390, height: 1400 });
		try {
			const figures = (card: string) =>
				page.raw.evaluate((card) => {
					const box = (el: Element) => el.getBoundingClientRect();
					return [...document.querySelectorAll(`#${card} .t-figs > div`)].map((one) => {
						const [label, value] = [box(one.querySelector('dt')!), box(one.querySelector('dd')!)];
						return { labelTop: label.top, labelHeight: label.height, valueTop: value.top, gap: value.top - label.bottom };
					});
				}, card);
			const wrapped = await figures('wrap');
			expect(wrapped).toHaveLength(3);
			// The third label does not fit in one line of 18
			expect(wrapped[2].labelHeight).toBe(36);
			expect(wrapped[0].labelHeight).toBe(18);
			for (const one of wrapped) {
				expect(one.valueTop).toBe(wrapped[0].valueTop);
				expect(one.labelTop).toBe(wrapped[0].labelTop);
			}
			// With labels of one line each, the value stays at 4 from its label
			for (const one of await figures('active')) expect(one.gap).toBe(4);
			expect(wrapped[2].gap).toBe(4);
		} finally {
			await page.close();
		}
	});
});

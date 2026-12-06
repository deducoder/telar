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
});

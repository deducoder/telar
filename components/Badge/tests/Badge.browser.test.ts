import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('compact Badge', () => {
	for (const theme of behaviorThemes) {
		it(`is a 24 px symbol in the tone of its status, with no fill, and the text one keeps its pill (${theme})`, async () => {
			const page = await openFixture('BadgeStatusFixture', { theme });
			try {
				const [compact, full, icon] = await Promise.all([page.rect('#compact .t-badge'), page.rect('#full .t-badge'), page.rect('#compact svg')]);
				expect(compact.width).toBe(24);
				expect(compact.height).toBe(24);
				expect(icon.width, 'the symbol is not smaller than a text one').toBeGreaterThanOrEqual(20);
				expect(full.width, 'with text it is wider').toBeGreaterThan(compact.width);
				const [c, f] = await Promise.all([page.style('#compact .t-badge', ['color', 'backgroundColor']), page.style('#full .t-badge', ['color', 'backgroundColor'])]);
				expect(c.color, 'the same tone').toBe(f.color);
				expect(c.backgroundColor, 'no fill').toBe('rgba(0, 0, 0, 0)');
				expect(f.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
				const strokes = await page.evaluate<string[]>(`[...document.querySelectorAll('#strokes svg')].map((s) => getComputedStyle(s.querySelector('circle, path')).fill)`);
				expect(strokes.length).toBe(8);
				const ends = await Promise.all(['#full .t-badge', '#strokes .t-badge'].map((s) => page.rect(s)));
				expect(ends[1].height).toBe(24);
			} finally {
				await page.close();
			}
		});
	}

	it('keeps its symbol inside a row, at the end, before the chevron', async () => {
		const page = await openFixture('BadgeStatusFixture');
		try {
			const [badge, chevron] = await Promise.all([page.rect('#row .t-badge'), page.rect('#row > .t-ico')]);
			expect(chevron.left - badge.right).toBeCloseTo(16, 0);
		} finally {
			await page.close();
		}
	});
});

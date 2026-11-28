import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('choice row with a second line', () => {
	for (const theme of behaviorThemes) {
		it(`puts the second line under the label in 13/18 and the muted tone (${theme})`, async () => {
			const page = await openFixture('ChoiceTwoFixture', { theme });
			try {
				const s = await page.style('#second', ['fontSize', 'lineHeight', 'color']);
				expect(s.fontSize).toBe('13px');
				expect(s.lineHeight).toBe('18px');
				const muted = await page.evaluate<string>(`(() => { const e = document.createElement('i'); e.style.color = 'var(--text-muted)'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).color; e.remove(); return c; })()`);
				expect(s.color).toBe(muted);
				const second = await page.rect('#second');
				const label = await page.rect('#short > span');
				expect(second.top).toBeGreaterThanOrEqual(label.top + 24 - 0.5);
				expect(Math.abs(second.left - label.left)).toBeLessThan(0.5);
			} finally {
				await page.close();
			}
		});

		it(`takes up to two lines of a long second line and no more (${theme})`, async () => {
			const page = await openFixture('ChoiceTwoFixture', { theme });
			try {
				const second = await page.rect('#second-long');
				expect(Math.round(second.height)).toBe(36);
			} finally {
				await page.close();
			}
		});

		it(`keeps the short detail on the right (${theme})`, async () => {
			const page = await openFixture('ChoiceTwoFixture', { theme });
			try {
				const row = await page.rect('#short');
				const detail = await page.rect('#detail');
				expect(Math.round(row.right - detail.right)).toBe(16);
				const second = await page.rect('#second');
				expect(second.right).toBeLessThanOrEqual(detail.left);
			} finally {
				await page.close();
			}
		});
	}
});

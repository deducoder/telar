import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('unit after a number', () => {
	for (const theme of behaviorThemes) {
		it(`sits inside the field, muted, 16 from the right edge, with tabular figures (${theme})`, async () => {
			const page = await openFixture('SuffixFixture', { theme });
			try {
				const field = await page.rect('#suffix');
				const unit = await page.rect('#suffix .suf');
				expect(field.width).toBe(96);
				expect(Math.round(field.right - unit.right)).toBe(16);
				expect(unit.left).toBeGreaterThan(field.left);
				expect(await page.style('#suffix .suf', ['color', 'pointerEvents'])).toEqual({
					color: await page.evaluate<string>(`getComputedStyle(document.querySelector('.telar')).getPropertyValue('--text-muted') && (() => { const probe = document.createElement('i'); probe.style.color = 'var(--text-muted)'; document.querySelector('.telar').append(probe); const color = getComputedStyle(probe).color; probe.remove(); return color; })()`),
					pointerEvents: 'none'
				});
				const input = await page.style('#suffix .t-input', ['fontVariantNumeric', 'paddingLeft', 'paddingRight']);
				expect(input.fontVariantNumeric).toContain('tabular-nums');
				expect(input.paddingLeft).toBe('16px');
				expect(input.paddingRight).toBe('44px');
			} finally {
				await page.close();
			}
		});

		it(`keeps a field with a prefix as it was (${theme})`, async () => {
			const page = await openFixture('SuffixFixture', { theme });
			try {
				const input = await page.style('#prefix .t-input', ['fontVariantNumeric', 'paddingLeft']);
				expect(input.paddingLeft).toBe('44px');
				expect(input.fontVariantNumeric).not.toContain('tabular-nums');
			} finally {
				await page.close();
			}
		});
	}
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const fills = `(() => {
	const bg = (el) => getComputedStyle(el).backgroundColor;
	const q = (s) => document.querySelector(s);
	return {
		surface: bg(document.querySelector('.telar')),
		piece: bg(q('#row')),
		free: bg(q('#free')),
		neutral: bg(q('#row .t-badge:not([class*="t-badge--"])')),
		muted: bg(q('#row .t-badge--muted')),
		accent: bg(q('#row .t-badge--accent')),
		group: bg(q('#group .t-badge')),
		card: bg(q('#card .t-badge')),
		choice: bg(q('#choice .t-badge'))
	};
})()`;

describe('the neutral and muted badge inside a filled piece', () => {
	for (const theme of behaviorThemes) {
		it(`uses the surface, not the fill of the piece (${theme})`, async () => {
			const page = await openFixture('BadgeFixture', { theme });
			try {
				const f = await page.evaluate<Record<string, string>>(fills);
				expect(f.piece).not.toBe(f.surface);
				for (const where of ['neutral', 'muted', 'group', 'card', 'choice']) expect(f[where], where).toBe(f.surface);
				expect(f.free, 'alone it keeps the neutral fill').toBe(f.piece);
				expect(f.accent, 'accent keeps its tint').not.toBe(f.surface);
			} finally {
				await page.close();
			}
		});
	}
});

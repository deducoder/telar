import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** The first family of the computed font of `selector` and the first one of `--font-text`, without quotes. */
const families = (page: Awaited<ReturnType<typeof openFixture>>, selector: string) =>
	page.raw.evaluate((one) => {
		const first = (stack: string) => stack.split(',')[0].trim().replace(/^["']|["']$/g, '');
		return [first(getComputedStyle(document.querySelector(one)!).fontFamily), first(getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--font-text'))];
	}, selector);

describe('terms, accept line and icon circle', () => {
	for (const theme of behaviorThemes) {
		it(`sets legal titles in sans 500 18/26, body in sans 15/24 and 24 between sections (${theme})`, async () => {
			const page = await openFixture('TermsFixture', { theme });
			try {
				const h = await page.style('#legal h3', ['fontSize', 'lineHeight', 'fontFamily', 'fontWeight']);
				expect([h.fontSize, h.lineHeight, h.fontWeight]).toEqual(['18px', '26px', '500']);
				const [family, text] = await families(page, '#legal h3');
				expect(family).toBe(text);
				const p = await page.style('#legal p', ['fontSize', 'lineHeight', 'fontFamily']);
				expect(p.fontSize).toBe('15px');
				expect(p.lineHeight).toBe('24px');
				expect(p.fontFamily).not.toContain('Serif');
				const gap = await page.evaluate<number>(`(() => { const s = document.querySelectorAll('#legal > section'); return s[1].getBoundingClientRect().top - s[0].getBoundingClientRect().bottom; })()`);
				expect(Math.round(gap)).toBe(24);
			} finally {
				await page.close();
			}
		});

		it(`shows a 20 check and a one-line 16/24 label with links inside (${theme})`, async () => {
			const page = await openFixture('TermsFixture', { theme });
			try {
				const box = await page.rect('#box');
				expect(Math.round(box.width)).toBe(20);
				expect(Math.round(box.height)).toBe(20);
				const label = await page.style('#accept > span', ['fontSize', 'lineHeight']);
				expect(label.fontSize).toBe('16px');
				expect(label.lineHeight).toBe('24px');
				const row = await page.rect('#accept');
				expect(row.height).toBeGreaterThanOrEqual(44);
				expect(await page.evaluate<number>(`document.querySelectorAll('#accept a').length`)).toBe(2);
			} finally {
				await page.close();
			}
		});

		it(`opens a link of the label without changing the check (${theme})`, async () => {
			const page = await openFixture('TermsFixture', { theme });
			try {
				await page.raw.click('#link');
				expect(await page.evaluate<string>(`location.hash`)).toBe('#terms');
				expect(await page.evaluate<boolean>(`document.querySelector('#box').checked`)).toBe(false);
				await page.raw.click('#accept > span', { position: { x: 2, y: 12 } });
				expect(await page.evaluate<boolean>(`document.querySelector('#box').checked`)).toBe(true);
			} finally {
				await page.close();
			}
		});

		it(`leads a line with a 20 icon in a 40 circle in the accent tint (${theme})`, async () => {
			const page = await openFixture('TermsFixture', { theme });
			try {
				const circle = await page.rect('#circle');
				expect(Math.round(circle.width)).toBe(40);
				expect(Math.round(circle.height)).toBe(40);
				const icon = await page.rect('#circle > .t-ico');
				expect(Math.round(icon.width)).toBe(20);
				expect(Math.round(icon.height)).toBe(20);
				const s = await page.style('#circle', ['borderRadius', 'backgroundColor', 'color']);
				expect(s.borderRadius).toBe('999px');
				const [tint, accent] = await page.evaluate<string[]>(`(() => { const probe = (v, p) => { const e = document.createElement('i'); e.style[p] = 'var(' + v + ')'; document.querySelector('.telar').append(e); const c = getComputedStyle(e)[p]; e.remove(); return c; }; return [probe('--accent-tint', 'backgroundColor'), probe('--accent', 'color')]; })()`);
				expect(s.backgroundColor).toBe(tint);
				expect(s.color).toBe(accent);
			} finally {
				await page.close();
			}
		});
	}
});

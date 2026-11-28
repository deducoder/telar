import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const colorOf = (variable: string) => `(() => { const p = document.createElement('i'); p.style.color = 'var(${variable})'; p.style.backgroundColor = 'var(${variable})'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`;

describe('state head', () => {
	for (const theme of behaviorThemes) {
		it(`draws a 24 icon in a 48 circle in the accent tint, the title 28/36 in serif and the text 16/24 muted, left aligned (${theme})`, async () => {
			const page = await openFixture('StateHeadFixture', { theme });
			try {
				const circle = await page.rect('#head > .ico');
				expect([circle.width, circle.height]).toEqual([48, 48]);
				expect((await page.style('#head > .ico', ['borderRadius'])).borderRadius).toBe('999px');
				const icon = await page.rect('#head > .ico > .t-ico');
				expect([icon.width, icon.height]).toEqual([24, 24]);
				const tint = await page.evaluate<string>(`(() => { const p = document.createElement('i'); p.style.backgroundColor = 'var(--accent-tint)'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c; })()`);
				const ico = await page.style('#head > .ico', ['backgroundColor', 'color']);
				expect(ico.backgroundColor).toBe(tint);
				expect(ico.color).toBe(await page.evaluate<string>(colorOf('--accent')));
				const title = await page.style('#head h1', ['fontSize', 'lineHeight', 'fontFamily']);
				expect([title.fontSize, title.lineHeight]).toEqual(['28px', '36px']);
				expect(title.fontFamily).toContain('Serif');
				const text = await page.style('#head p', ['fontSize', 'lineHeight', 'color']);
				expect([text.fontSize, text.lineHeight]).toEqual(['16px', '24px']);
				expect(text.color).toBe(await page.evaluate<string>(colorOf('--text-muted')));
				const head = await page.rect('#head');
				const h1 = await page.rect('#head h1');
				expect(Math.round(h1.left - head.left)).toBe(0);
				expect(Math.round(circle.left - head.left)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it(`puts Steps 24 under the head (${theme})`, async () => {
			const page = await openFixture('StateHeadFixture', { theme });
			try {
				const head = await page.rect('#head');
				const steps = await page.rect('#steps');
				expect(Math.round(steps.top - head.bottom)).toBe(24);
			} finally {
				await page.close();
			}
		});
	}
});

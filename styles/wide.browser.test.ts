import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const probe = (variable: string, prop: string) =>
	`(() => { const e = document.createElement('i'); e.style.${prop} = 'var(${variable})'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).${prop}; e.remove(); return c; })()`;

for (const theme of ['light', 'dark'] as const) {
	describe(`wide photo card (${theme})`, () => {
		it('takes the whole width, with a 3:2 photo, a name in one line and a description up to two lines in 14/20 muted', async () => {
			const page = await openFixture('WideFixture', { theme, width: 390 });
			try {
				const screen = await page.rect('#screen');
				const card = await page.rect('#w');
				expect(Math.round(card.width)).toBe(Math.round(screen.width));
				const photo = await page.rect('#w .ph');
				expect(Math.abs(photo.width / photo.height - 1.5)).toBeLessThan(0.01);
				const name = await page.rect('#wn');
				expect(Math.round(name.height)).toBe(28);
				const desc = await page.rect('#wd');
				expect(Math.round(desc.height)).toBe(40);
				const s = await page.style('#wd', ['fontSize', 'lineHeight', 'color']);
				expect([s.fontSize, s.lineHeight]).toEqual(['14px', '20px']);
				expect(s.color).toBe(await page.evaluate<string>(probe('--text-muted', 'color')));
			} finally {
				await page.close();
			}
		});

		it('cuts the description of a photo card with an action and no variant in one line', async () => {
			const page = await openFixture('WideFixture', { theme, width: 390 });
			try {
				const desc = await page.rect('#s1d');
				expect(Math.round(desc.height)).toBe(20);
				expect(await page.evaluate<boolean>(`(() => { const d = document.querySelector('#s1d'); return d.scrollHeight > d.clientHeight; })()`)).toBe(true);
				const s = await page.style('#s1d', ['fontSize', 'lineHeight']);
				expect([s.fontSize, s.lineHeight]).toEqual(['14px', '20px']);
			} finally {
				await page.close();
			}
		});
	});
}

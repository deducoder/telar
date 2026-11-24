import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const probe = (variable: string, prop: string) =>
	`(() => { const e = document.createElement('i'); e.style.${prop} = 'var(${variable})'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).${prop}; e.remove(); return c; })()`;

for (const theme of ['light', 'dark'] as const) {
	describe(`wide photo card (${theme})`, () => {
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

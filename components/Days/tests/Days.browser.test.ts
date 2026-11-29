import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('Days in a real browser', () => {
	for (const theme of behaviorThemes) {
		it(`reaches 44 of touch area on every day and shows the chosen ones in the accent tint (${theme})`, async () => {
			const page = await openFixture('DaysFixture', { theme });
			try {
				const sizes = await page.evaluate<{ width: number; height: number }[]>(`[...document.querySelectorAll('.t-days > button')].map((el) => {
					const box = el.getBoundingClientRect();
					const style = getComputedStyle(el, '::before');
					const inset = Math.abs(parseFloat(style.top));
					return { width: box.width + inset * 2, height: box.height + inset * 2 };
				})`);
				expect(sizes).toHaveLength(7);
				for (const size of sizes) expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44);
				const [on, off] = await page.evaluate<string[][]>(`['[aria-pressed="true"]', '[aria-pressed="false"]'].map((s) => {
					const el = document.querySelector('.t-days > button' + s);
					const style = getComputedStyle(el);
					return [style.backgroundColor, style.color];
				})`);
				const accent = await page.evaluate<string>(`(() => { const p = document.createElement('i'); p.style.color = 'var(--accent)'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`);
				expect(on[1]).toBe(accent);
				expect(on[0]).not.toBe(off[0]);
			} finally {
				await page.close();
			}
		});
	}

	it('fits in one row of 328', async () => {
		const page = await openFixture('DaysFixture');
		try {
			const row = await page.rect('.t-days');
			const last = await page.rect('.t-days > button:last-child');
			expect(row.height).toBe(40);
			expect(last.right).toBeLessThanOrEqual(row.right + 0.5);
		} finally {
			await page.close();
		}
	});
});

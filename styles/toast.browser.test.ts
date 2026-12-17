import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const TONES = { ok: '--success', info: '--info', error: '--danger' } as const;

for (const theme of ['light', 'dark']) {
	describe(`a toast as a compact pill (${theme})`, () => {
		const open = () => openFixture('ToastPillFixture', { theme, width: 390, height: 400 });

		it('is 48 high and as wide as its icon and its text, centered where it is drawn, with 16 before the icon and 20 after the text', async () => {
			const page = await open();
			try {
				for (const tone of Object.keys(TONES)) {
					const size = await page.raw.evaluate((tone) => {
						const toast = document.getElementById(`toast-${tone}`)!;
						const icon = toast.querySelector('svg')!.getBoundingClientRect();
						const text = toast.querySelector('span')!;
						const range = document.createRange();
						range.selectNodeContents(text);
						const box = toast.getBoundingClientRect();
						const column = toast.parentElement!.getBoundingClientRect();
						const inner = parseFloat(getComputedStyle(toast.parentElement!).paddingLeft);
						return { centered: Math.abs(box.left - column.left - inner - (column.right - inner - box.right)), height: box.height, width: box.width, icon: [icon.width, icon.height], before: icon.left - box.left, after: box.right - range.getBoundingClientRect().right, gap: text.getBoundingClientRect().left - icon.right };
					}, tone);
					expect(size.height, tone).toBe(48);
					expect(size.centered, tone).toBeLessThanOrEqual(0.5);
					expect(size.icon, tone).toEqual([20, 20]);
					expect(size.before, tone).toBe(16);
					expect(Math.abs(size.after - 20), tone).toBeLessThanOrEqual(0.5);
					expect(size.width, tone).toBeLessThan(358);
				}
			} finally {
				await page.close();
			}
		});

		it('lies on the raised surface with its line of 1, and carries its tone in its icon and its letters, readable at 4.5:1 at least', async () => {
			const page = await open();
			try {
				for (const [tone, token] of Object.entries(TONES)) {
					const look = await page.raw.evaluate(
						([tone, token]) => {
							const probe = (value: string) => {
								const one = document.createElement('i');
								one.style.color = value;
								document.querySelector('.telar')!.append(one);
								const color = getComputedStyle(one).color;
								one.remove();
								return color;
							};
							const toast = document.getElementById(`toast-${tone}`)!;
							const style = getComputedStyle(toast);
							return {
								background: style.backgroundColor,
								raised: probe('var(--surface-raised)'),
								shadow: style.boxShadow,
								line: probe('var(--line)'),
								tone: probe(`var(${token})`),
								text: getComputedStyle(toast.querySelector('span')!).color,
								icon: getComputedStyle(toast.querySelector('svg')!).color
							};
						},
						[tone, token]
					);
					expect(look.background, tone).toBe(look.raised);
					expect(look.shadow, tone).toBe(`${look.line} 0px 0px 0px 1px`);
					expect(look.text, tone).toBe(look.tone);
					expect(look.icon, tone).toBe(look.tone);
					const rgb = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
					const lum = (color: string) => {
						const [r, g, b] = rgb(color).map((v) => {
							const c = v / 255;
							return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
						});
						return 0.2126 * r + 0.7152 * g + 0.0722 * b;
					};
					const [hi, lo] = [lum(look.text), lum(look.background)].sort((a, b) => b - a);
					expect((hi + 0.05) / (lo + 0.05), tone).toBeGreaterThanOrEqual(4.5);
				}
			} finally {
				await page.close();
			}
		});
	});
}

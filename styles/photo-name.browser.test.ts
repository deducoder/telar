import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const forms = [
	['vertical', 'v'],
	['horizontal', 's'],
	['small horizontal', 'ss'],
	['large with its plate', 'w']
] as const;

for (const theme of behaviorThemes) {
	describe(`the name in the place of a missing photo (${theme})`, () => {
		for (const [form, id] of forms) {
			it(`puts the name of a ${form} card centered where its photo goes, in the text type and the secondary color, and leaves the rest of the card as with its photo`, async () => {
				const page = await openFixture('PhotoNameFixture', { theme, width: 422, height: 1600 });
				try {
					const read = await page.raw.evaluate((id) => {
						const probe = document.createElement('i');
						probe.style.cssText = 'color:var(--text-muted);font-family:var(--font-text)';
						document.querySelector(`#${id}`)!.append(probe);
						const muted = getComputedStyle(probe).color, text = getComputedStyle(probe).fontFamily;
						probe.remove();
						const parts = (cardId: string) => {
							const card = document.querySelector(`#${cardId}`)!, c = card.getBoundingClientRect();
							const at = (selector: string) => {
								const r = card.querySelector(selector)!.getBoundingClientRect();
								return [r.left - c.left, r.top - c.top, r.width, r.height].map(Math.round);
							};
							return { card: [Math.round(c.width), Math.round(c.height)], ph: at('.ph'), name: at('h4'), price: at('.t-card-price'), action: at('.t-btn'), radius: getComputedStyle(card.querySelector('.ph')!).borderRadius };
						};
						const ph = document.querySelector(`#${id} .ph`)!, name = ph.querySelector('.t-img-name')!;
						const p = ph.getBoundingClientRect(), n = name.getBoundingClientRect(), style = getComputedStyle(name);
						return {
							without: parts(id),
							with: parts(`${id}-photo`),
							icon: ph.querySelector('.t-ico') !== null,
							// The large card centers it in what its plate leaves in view of the place, as it did with the icon
							center: (() => {
								const plate = document.querySelector(`#${id} .t-card-plate`), bottom = plate ? plate.getBoundingClientRect().top : p.bottom;
								return [Math.round(n.left + n.width / 2 - (p.left + p.width / 2)), Math.round(n.top + n.height / 2 - (p.top + bottom) / 2)];
							})(),
							type: [style.fontFamily === text, style.color === muted, style.textAlign],
							fill: getComputedStyle(ph).backgroundColor !== 'rgba(0, 0, 0, 0)'
						};
					}, id);
					expect(read.without).toEqual(read.with);
					expect(read.icon).toBe(false);
					expect(read.center.map(Math.abs).every((off) => off <= 1), String(read.center)).toBe(true);
					expect(read.type).toEqual([true, true, 'center']);
					expect(read.fill).toBe(true);
				} finally {
					await page.close();
				}
			});
		}

		it('takes up to three lines for a name that does not fit and ends it in an ellipsis', async () => {
			const page = await openFixture('PhotoNameFixture', { theme, width: 422, height: 1600 });
			try {
				const name = await page.raw.evaluate(() => {
					const name = document.querySelector('#v-long .t-img-name') as HTMLElement;
					const style = getComputedStyle(name);
					return { lines: Math.round(name.getBoundingClientRect().height / parseFloat(style.lineHeight)), cut: name.scrollHeight > name.clientHeight + 1, clamp: style.webkitLineClamp };
				});
				expect(name).toEqual({ lines: 3, cut: true, clamp: '3' });
			} finally {
				await page.close();
			}
		});
	});
}

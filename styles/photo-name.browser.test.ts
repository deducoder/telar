import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the name in the place of a missing photo (${theme})`, () => {
		it('is centered where the photo goes, in the text type and the secondary color, and leaves the rest of the card as with its photo', async () => {
			const page = await openFixture('PhotoNameFixture', { theme, width: 640, height: 500 });
			try {
				const read = await page.raw.evaluate(() => {
					const probe = document.createElement('i');
					probe.style.cssText = 'color:var(--text-muted);font-family:var(--font-text)';
					document.querySelector('#without')!.append(probe);
					const muted = getComputedStyle(probe).color, text = getComputedStyle(probe).fontFamily;
					probe.remove();
					const parts = (id: string) => {
						const card = document.querySelector(`#${id}`)!, c = card.getBoundingClientRect();
						const at = (selector: string) => {
							const r = card.querySelector(selector)!.getBoundingClientRect();
							return [r.left - c.left, r.top - c.top, r.width, r.height].map(Math.round);
						};
						return { card: [Math.round(c.width), Math.round(c.height)], ph: at('.photo'), name: at('h4'), radius: getComputedStyle(card.querySelector('.photo')!).borderRadius };
					};
					const ph = document.querySelector('#without .photo')!, name = ph.querySelector('.t-img-name')!;
					const p = ph.getBoundingClientRect(), n = name.getBoundingClientRect(), style = getComputedStyle(name);
					return {
						without: parts('without'),
						with: parts('with'),
						center: [Math.round(n.left + n.width / 2 - (p.left + p.width / 2)), Math.round(n.top + n.height / 2 - (p.top + p.height / 2))],
						type: [style.fontFamily === text, style.color === muted, style.textAlign],
						fill: getComputedStyle(ph).backgroundColor !== 'rgba(0, 0, 0, 0)'
					};
				});
				expect(read.without).toEqual(read.with);
				expect(read.center.map(Math.abs).every((off) => off <= 1), String(read.center)).toBe(true);
				expect(read.type).toEqual([true, true, 'center']);
				expect(read.fill).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('takes up to three lines for a name that does not fit and ends it in an ellipsis', async () => {
			const page = await openFixture('PhotoNameFixture', { theme, width: 640, height: 500 });
			try {
				const name = await page.raw.evaluate(() => {
					const name = document.querySelector('#long .t-img-name') as HTMLElement;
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

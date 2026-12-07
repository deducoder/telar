import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const probe = (variable: string, prop: string) =>
	`(() => { const e = document.createElement('i'); e.style.${prop} = 'var(${variable})'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).${prop}; e.remove(); return c; })()`;

for (const theme of behaviorThemes) {
	describe(`wide photo card (${theme})`, () => {
		it('takes the whole width, with a square photo, a name and a description up to two lines each, the description in 14/20 muted', async () => {
			const page = await openFixture('WideFixture', { theme, width: 390 });
			try {
				const screen = await page.rect('#screen');
				const card = await page.rect('#w');
				expect(Math.round(card.width)).toBe(Math.round(screen.width));
				const photo = await page.rect('#w .ph');
				expect(Math.abs(photo.width / photo.height - 1)).toBeLessThan(0.01);
				const name = await page.rect('#wn');
				expect(Math.round(name.height)).toBe(48);
				const desc = await page.rect('#wd');
				expect(Math.round(desc.height)).toBe(40);
				const s = await page.style('#wd', ['fontSize', 'lineHeight', 'color']);
				expect([s.fontSize, s.lineHeight]).toEqual(['14px', '20px']);
				expect(s.color).toBe(await page.evaluate<string>(probe('--text-muted', 'color')));
			} finally {
				await page.close();
			}
		});

		it('puts the primary icon button of 44 to the right of the data in the foot of its plate', async () => {
			const page = await openFixture('WideFixture', { theme, width: 390 });
			try {
				const btn = await page.rect('#wb');
				const price = await page.rect('#wp');
				const foot = await page.rect('#wf');
				expect([Math.round(btn.width), Math.round(btn.height)]).toEqual([44, 44]);
				expect(price.right).toBeLessThanOrEqual(btn.left);
				expect(btn.right).toBeLessThanOrEqual(foot.right + 0.5);
				expect(Math.abs(btn.top + btn.height / 2 - (price.top + price.height / 2))).toBeLessThan(2);
				expect((await page.style('#wb', ['backgroundColor'])).backgroundColor).toBe(await page.evaluate<string>(probe('--accent', 'backgroundColor')));
				expect(await page.evaluate<string>(`document.querySelector('#wb').getAttribute('aria-label')`)).toBe('Agregar');
				const k = await page.style('#wb', ['flexShrink', 'marginLeft', 'marginTop']);
				expect([k.flexShrink, k.marginLeft, k.marginTop]).toEqual(['0', '0px', '0px']);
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

		it('shows in the section head, at its right, until when the item is valid', async () => {
			const page = await openFixture('WideFixture', { theme, width: 390 });
			try {
				const head = await page.rect('#head');
				const title = await page.rect('#head h3');
				const until = await page.rect('#until');
				expect(await page.evaluate<string>(`document.querySelector('#until').textContent`)).toBe('Hasta las 17:00');
				expect(title.right).toBeLessThanOrEqual(until.left);
				expect(until.right).toBeLessThanOrEqual(head.right + 8.5);
				const s = await page.style('#until', ['fontSize', 'lineHeight', 'color']);
				expect([s.fontSize, s.lineHeight]).toEqual(['13px', '18px']);
				expect(s.color).toBe(await page.evaluate<string>(probe('--text-muted', 'color')));
				const card = await page.rect('#w');
				expect(Math.round(until.right)).toBe(Math.round(card.right));
				expect(head.bottom).toBeLessThanOrEqual(card.top);
			} finally {
				await page.close();
			}
		});
	});
}

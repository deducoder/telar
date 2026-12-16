import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 392, height: 900 };
const TEXT = ['color', 'font', 'textAlign'];
const STAMP = ['backgroundColor', 'color', 'boxShadow', 'borderTopLeftRadius'];

for (const theme of behaviorThemes) {
	describe(`StampCard (${theme})`, () => {
		it('draws the title, the progress and each stamp as the card with a code does', async () => {
			const page = await openFixture('StampCardFixture', { theme, ...phone });
			try {
				const [plain, coded] = [await page.rect('#plain .t-code--card'), await page.rect('#coded .t-code--card')];
				expect([plain.left, plain.width]).toEqual([coded.left, coded.width]);
				expect(await page.style('#plain .t-code--card', ['backgroundColor', 'borderTopLeftRadius', 'paddingTop', 'paddingLeft'])).toEqual(
					await page.style('#coded .t-code--card', ['backgroundColor', 'borderTopLeftRadius', 'paddingTop', 'paddingLeft'])
				);
				for (const part of ['h3', '.t-code-head p', '.t-stamps']) {
					const [a, b] = [await page.rect(`#plain ${part}`), await page.rect(`#coded ${part}`)];
					expect([a.left - plain.left, a.top - plain.top, a.width, a.height], part).toEqual([b.left - coded.left, b.top - coded.top, b.width, b.height]);
				}
				expect(await page.style('#plain h3', TEXT)).toEqual(await page.style('#coded h3', TEXT));
				expect(await page.style('#plain .t-code-head p', TEXT)).toEqual(await page.style('#coded .t-code-head p', TEXT));
				for (let i = 1; i <= 10; i++) {
					const [a, b] = [await page.rect(`#plain .t-stamp:nth-child(${i})`), await page.rect(`#coded .t-stamp:nth-child(${i})`)];
					expect([a.left - plain.left, a.top - plain.top, a.width, a.height], `stamp ${i}`).toEqual([b.left - coded.left, b.top - coded.top, b.width, b.height]);
					expect(await page.style(`#plain .t-stamp:nth-child(${i})`, STAMP), `stamp ${i}`).toEqual(await page.style(`#coded .t-stamp:nth-child(${i})`, STAMP));
				}
			} finally {
				await page.close();
			}
		});

		it('with a logo draws it in a circle of 48, centered, 24 under the top of the box and 12 over the title, filling it over the page background', async () => {
			for (const logo of ['opaque', 'clear']) {
				const page = await openFixture('StampCardFixture', { theme, props: { logo }, ...phone });
				try {
					const box = await page.rect('#plain .t-code--card');
					const img = await page.rect('#plain .t-code-logo');
					const title = await page.rect('#plain h3');
					expect([img.width, img.height], logo).toEqual([48, 48]);
					expect(img.left + img.width / 2, logo).toBeCloseTo(box.left + box.width / 2, 0);
					expect(Math.round(img.top - box.top), logo).toBe(24);
					expect(Math.round(title.top - img.bottom), logo).toBe(12);
					const look = await page.style('#plain .t-code-logo', ['objectFit', 'borderTopLeftRadius', 'backgroundColor', 'backgroundImage']);
					expect(look.objectFit, logo).toBe('cover');
					expect(parseFloat(look.borderTopLeftRadius), logo).toBeGreaterThanOrEqual(24);
					expect(look.backgroundImage, logo).toBe('none');
					expect(look.backgroundColor, logo).toBe((await page.style('.telar', ['backgroundColor'])).backgroundColor);
					expect(look.backgroundColor, logo).not.toBe((await page.style('#plain .t-code--card', ['backgroundColor'])).backgroundColor);
				} finally {
					await page.close();
				}
			}
		});

		it('ends the box 24 under the stamps, as it starts 24 over the title', async () => {
			const page = await openFixture('StampCardFixture', { theme, ...phone });
			try {
				const box = await page.rect('#plain .t-code--card');
				const stamps = await page.rect('#plain .t-stamps');
				const title = await page.rect('#plain h3');
				expect(Math.round(title.top - box.top)).toBe(24);
				expect(Math.round(box.bottom - stamps.bottom)).toBe(24);
			} finally {
				await page.close();
			}
		});

		it('says a paused card in the text color at weight 500, as the card with a code does', async () => {
			const page = await openFixture('StampCardFixture', { theme, props: { paused: '1' }, ...phone });
			try {
				const line = await page.style('#plain .t-code-head p', ['color', 'fontWeight']);
				expect(line.fontWeight).toBe('500');
				expect(line).toEqual(await page.style('#coded .t-code-head p', ['color', 'fontWeight']));
				expect(await page.raw.textContent('#plain .t-code-head p')).toBe('En pausa');
			} finally {
				await page.close();
			}
		});

		it('with no stamp earned leaves every one on the surface and the gift in outline', async () => {
			const page = await openFixture('StampCardFixture', { theme, props: { earned: '0' }, ...phone });
			try {
				expect(await page.evaluate<number>(`document.querySelectorAll('#plain .t-stamp.is-on').length`)).toBe(0);
				const first = await page.style('#plain .t-stamp:nth-child(1)', STAMP);
				const gift = await page.style('#plain .t-stamp--gift', STAMP);
				expect(gift.backgroundColor).toBe(first.backgroundColor);
				expect(gift.boxShadow).not.toBe('none');
				expect(first.boxShadow).toBe('none');
			} finally {
				await page.close();
			}
		});
	});
}

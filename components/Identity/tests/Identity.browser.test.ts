import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const probe = (variable: string, prop: string) =>
	`(() => { const e = document.createElement('i'); e.style.${prop} = 'var(${variable})'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).${prop}; e.remove(); return c; })()`;

for (const theme of behaviorThemes) {
	describe(`Identity (${theme})`, () => {
		it('keeps 80 characters with no spaces inside 390 and breaks them', async () => {
			const page = await openFixture('IdentityFixture', { theme, width: 390, height: 600, props: { long: '1' } });
			try {
				expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
				const column = await page.rect('.t-ident');
				for (const selector of ['.t-ident h2', '.t-ident p']) {
					const box = await page.rect(selector);
					expect(Math.round(box.width), selector).toBeLessThanOrEqual(Math.round(column.width));
					expect(box.height, selector).toBeGreaterThan(36);
				}
			} finally {
				await page.close();
			}
		});

		it('is a centered column: photo of 120 round, name 16 below, line 8 below', async () => {
			const page = await openFixture('IdentityFixture', { theme, width: 360, height: 600 });
			try {
				const photo = await page.rect('.t-ident-img');
				const name = await page.rect('.t-ident h2');
				const line = await page.rect('.t-ident p');
				const column = await page.rect('.t-ident');
				expect(Math.round(photo.width)).toBe(120);
				expect(Math.round(photo.height)).toBe(120);
				expect(parseFloat((await page.style('.t-ident-img', ['borderTopLeftRadius'])).borderTopLeftRadius)).toBeGreaterThanOrEqual(60);
				expect(Math.round(name.top - photo.bottom)).toBe(16);
				expect(Math.round(line.top - name.bottom)).toBe(8);
				for (const box of [photo]) expect(Math.round(box.left + box.width / 2)).toBe(Math.round(column.left + column.width / 2));
				const h2 = await page.style('.t-ident h2', ['fontSize', 'lineHeight', 'textAlign']);
				expect(h2).toEqual({ fontSize: '28px', lineHeight: '36px', textAlign: 'center' });
				const p = await page.style('.t-ident p', ['fontSize', 'lineHeight']);
				expect(p).toEqual({ fontSize: '16px', lineHeight: '24px' });
			} finally {
				await page.close();
			}
		});

		it('fills the circle with a logo, edge to edge and centered, over the background of the cards where it is transparent', async () => {
			const page = await openFixture('IdentityFixture', { theme, width: 360, height: 600, props: { logo: '1' } });
			try {
				const img = await page.style('.t-ident-img', ['objectFit', 'objectPosition', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'backgroundColor', 'backgroundImage']);
				expect(img.objectFit).toBe('cover');
				expect(img.objectPosition).toBe('50% 50%');
				expect([img.paddingTop, img.paddingRight, img.paddingBottom, img.paddingLeft]).toEqual(['0px', '0px', '0px', '0px']);
				expect(img.backgroundColor).toBe(await page.evaluate<string>(probe('--surface-alt', 'backgroundColor')));
				expect(img.backgroundImage).toBe('none');
				const box = await page.rect('.t-ident-img');
				expect([Math.round(box.width), Math.round(box.height)]).toEqual([120, 120]);
			} finally {
				await page.close();
			}
		});

		it('keeps a photo filling the circle', async () => {
			const page = await openFixture('IdentityFixture', { theme, width: 360, height: 600 });
			try {
				const img = await page.style('.t-ident-img', ['objectFit', 'paddingTop']);
				expect([img.objectFit, img.paddingTop]).toEqual(['cover', '0px']);
			} finally {
				await page.close();
			}
		});

		it('shows the logo in the round upload of the owner as on the public page', async () => {
			const pub = await openFixture('IdentityFixture', { theme, width: 360, height: 600, props: { logo: '1' } });
			const owner = await openFixture('IdentityFixture', { theme, width: 360, height: 600, props: { owner: '1', logo: '1' } });
			try {
				const keys = ['objectFit', 'objectPosition', 'paddingTop', 'paddingLeft', 'backgroundColor', 'backgroundImage', 'width', 'height'];
				const a = await pub.style('.t-ident-img', keys);
				const b = await owner.style('.t-upload .img', keys);
				expect(b).toEqual(a);
			} finally {
				await pub.close();
				await owner.close();
			}
		});

		it('without a photo, starts with the name at the top and the line 8 below', async () => {
			const page = await openFixture('IdentityFixture', { theme, width: 360, height: 600, props: { bare: '1' } });
			try {
				const column = await page.rect('.t-ident');
				const name = await page.rect('.t-ident h2');
				const line = await page.rect('.t-ident p');
				expect(await page.evaluate<number>(`document.querySelectorAll('.t-ident img, .t-ident-img').length`)).toBe(0);
				expect(Math.round(name.top - column.top)).toBe(0);
				expect(Math.round(line.top - name.bottom)).toBe(8);
				expect(Math.round(column.bottom - line.bottom)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('leaves 16 from the photo to the name for the owner too, with no help in between', async () => {
			const page = await openFixture('IdentityFixture', { theme, width: 360, height: 600, props: { owner: '1' } });
			try {
				const photo = await page.rect('.t-ident .t-upload');
				const name = await page.rect('.t-ident h2');
				expect(Math.round(name.top - photo.bottom)).toBe(16);
				expect(await page.raw.locator('.t-ident .t-help').count()).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('gives the owner a round upload of the same size and place as the public photo', async () => {
			const pub = await openFixture('IdentityFixture', { theme, width: 360, height: 600 });
			const owner = await openFixture('IdentityFixture', { theme, width: 360, height: 600, props: { owner: '1' } });
			try {
				const a = await pub.rect('.t-ident-img');
				const b = await owner.rect('.t-ident .t-upload');
				expect([Math.round(b.width), Math.round(b.height), Math.round(b.left), Math.round(b.top)]).toEqual([
					Math.round(a.width),
					Math.round(a.height),
					Math.round(a.left),
					Math.round(a.top)
				]);
			} finally {
				await pub.close();
				await owner.close();
			}
		});
	});
}
